import { supabase } from '../lib/supabase';
import { Booking, BookingCreateDTO, BookingWithDetails, RoomAssignmentDTO } from '../types';

export const bookingService = {
  async createBooking(bookingData: BookingCreateDTO): Promise<Booking> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          user_id: user.id,
          property_id: bookingData.propertyId,
          requested_room_category: bookingData.requestedRoomCategory,
          check_in_date: bookingData.checkInDate,
          check_out_date: bookingData.checkOutDate,
          guest_count: bookingData.guestCount,
          booking_type: bookingData.bookingType,
          event_type: bookingData.eventType,
          expected_attendance: bookingData.expectedAttendance,
          special_requests: bookingData.specialRequests,
          status: 'requested',
          total_amount: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    if (bookingData.addons && bookingData.addons.length > 0) {
      const addonInserts = bookingData.addons.map(addon => ({
        booking_id: data.id,
        addon_type: addon.addonType,
        quantity: addon.quantity,
        price: addon.price,
      }));

      const { error: addonsError } = await supabase
        .from('booking_addons')
        .insert(addonInserts);

      if (addonsError) throw addonsError;
    }

    return this.mapBooking(data);
  },

  async getBookingsByUser(userId: string): Promise<BookingWithDetails[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        property:properties(*),
        room:rooms(*),
        addons:booking_addons(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(this.mapBookingWithDetails);
  },

  async getBookingById(id: string): Promise<BookingWithDetails | null> {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        user:users(*),
        property:properties(*),
        room:rooms(*),
        addons:booking_addons(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return this.mapBookingWithDetails(data);
  },

  async getBookingsByManager(): Promise<BookingWithDetails[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        user:users(*),
        property:properties(*),
        room:rooms(*),
        addons:booking_addons(*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(this.mapBookingWithDetails);
  },

  async updateBookingStatus(id: string, status: string, managerNotes?: string): Promise<Booking> {
    const updateData: any = { status };
    if (managerNotes) updateData.manager_notes = managerNotes;

    const { data, error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapBooking(data);
  },

  async assignRoomToBooking(assignment: RoomAssignmentDTO): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        room_id: assignment.roomId,
        status: 'allocated',
        manager_notes: assignment.managerNotes,
      })
      .eq('id', assignment.bookingId)
      .select()
      .single();

    if (error) throw error;
    return this.mapBooking(data);
  },

  async verifyOTP(bookingId: string, otpCode: string): Promise<Booking> {
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select('otp_code')
      .eq('id', bookingId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!booking) throw new Error('Booking not found');
    if (booking.otp_code !== otpCode) throw new Error('Invalid OTP code');

    const { data, error } = await supabase
      .from('bookings')
      .update({
        otp_verified: true,
        status: 'checked_in',
      })
      .eq('id', bookingId)
      .select()
      .single();

    if (error) throw error;
    return this.mapBooking(data);
  },

  async cancelBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, 'cancelled');
  },

  async checkoutBooking(id: string): Promise<Booking> {
    return this.updateBookingStatus(id, 'vacated');
  },

  mapBooking(data: any): Booking {
    return {
      id: data.id,
      userId: data.user_id,
      propertyId: data.property_id,
      roomId: data.room_id,
      requestedRoomCategory: data.requested_room_category,
      checkInDate: data.check_in_date,
      checkOutDate: data.check_out_date,
      guestCount: data.guest_count,
      status: data.status,
      bookingType: data.booking_type,
      eventType: data.event_type,
      expectedAttendance: data.expected_attendance,
      totalAmount: data.total_amount,
      paymentStatus: data.payment_status,
      paymentExempted: data.payment_exempted,
      managerNotes: data.manager_notes,
      otpCode: data.otp_code,
      otpVerified: data.otp_verified,
      specialRequests: data.special_requests,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  mapBookingWithDetails(data: any): BookingWithDetails {
    const booking = this.mapBooking(data);

    const result: BookingWithDetails = { ...booking };

    if (data.property) {
      result.property = {
        id: data.property.id,
        name: data.property.name,
        type: data.property.type,
        region: data.property.region,
        latitude: data.property.latitude,
        longitude: data.property.longitude,
        isExempted: data.property.is_exempted,
        category: data.property.category,
        description: data.property.description,
        amenities: data.property.amenities || [],
        createdBy: data.property.created_by,
        status: data.property.status,
        createdAt: data.property.created_at,
        updatedAt: data.property.updated_at,
      };
    }

    if (data.room) {
      result.room = {
        id: data.room.id,
        propertyId: data.room.property_id,
        roomNumber: data.room.room_number,
        roomType: data.room.room_type,
        capacity: data.room.capacity,
        pricePerNight: data.room.price_per_night,
        status: data.room.status,
        floor: data.room.floor,
        amenities: data.room.amenities || [],
        createdAt: data.room.created_at,
        updatedAt: data.room.updated_at,
      };
    }

    if (data.user) {
      result.user = {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.full_name,
        phoneNumber: data.user.phone_number,
        role: data.user.role,
        designation: data.user.designation,
        department: data.user.department,
        designationRank: data.user.designation_rank,
        isActive: data.user.is_active,
        isVerified: data.user.is_verified,
        createdAt: data.user.created_at,
        updatedAt: data.user.updated_at,
      };
    }

    if (data.addons) {
      result.addons = data.addons.map((addon: any) => ({
        id: addon.id,
        bookingId: addon.booking_id,
        addonType: addon.addon_type,
        quantity: addon.quantity,
        price: addon.price,
        createdAt: addon.created_at,
      }));
    }

    return result;
  },
};
