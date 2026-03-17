import { supabase } from '../lib/supabase';
import { Property, PropertyCreateDTO, PropertyFilter, PropertyWithRooms } from '../types';

export const propertyService = {
  async getAllProperties(filters?: PropertyFilter): Promise<Property[]> {
    let query = supabase
      .from('properties')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.region) {
      query = query.eq('region', filters.region);
    }

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.searchQuery) {
      query = query.ilike('name', `%${filters.searchQuery}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data || []).map(this.mapProperty);
  },

  async getPropertyById(id: string): Promise<Property | null> {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return this.mapProperty(data);
  },

  async getPropertyWithRooms(id: string): Promise<PropertyWithRooms | null> {
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (propertyError) throw propertyError;
    if (!property) return null;

    const { data: rooms, error: roomsError } = await supabase
      .from('rooms')
      .select('*')
      .eq('property_id', id);

    if (roomsError) throw roomsError;

    const availableRooms = (rooms || []).filter(r => r.status === 'available').length;

    return {
      ...this.mapProperty(property),
      rooms: (rooms || []).map((r: any) => ({
        id: r.id,
        propertyId: r.property_id,
        roomNumber: r.room_number,
        roomType: r.room_type,
        capacity: r.capacity,
        pricePerNight: r.price_per_night,
        status: r.status,
        floor: r.floor,
        amenities: r.amenities || [],
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
      availableRooms,
    };
  },

  async createProperty(propertyData: PropertyCreateDTO): Promise<Property> {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('properties')
      .insert([
        {
          name: propertyData.name,
          type: propertyData.type,
          region: propertyData.region,
          latitude: propertyData.latitude,
          longitude: propertyData.longitude,
          is_exempted: propertyData.isExempted,
          category: propertyData.category,
          description: propertyData.description,
          amenities: propertyData.amenities,
          created_by: user?.id,
          status: propertyData.status || 'draft',
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return this.mapProperty(data);
  },

  async updateProperty(id: string, propertyData: Partial<PropertyCreateDTO>): Promise<Property> {
    const updateData: any = {};

    if (propertyData.name) updateData.name = propertyData.name;
    if (propertyData.type) updateData.type = propertyData.type;
    if (propertyData.region) updateData.region = propertyData.region;
    if (propertyData.latitude !== undefined) updateData.latitude = propertyData.latitude;
    if (propertyData.longitude !== undefined) updateData.longitude = propertyData.longitude;
    if (propertyData.isExempted !== undefined) updateData.is_exempted = propertyData.isExempted;
    if (propertyData.category) updateData.category = propertyData.category;
    if (propertyData.description !== undefined) updateData.description = propertyData.description;
    if (propertyData.amenities) updateData.amenities = propertyData.amenities;
    if (propertyData.status) updateData.status = propertyData.status;

    const { data, error } = await supabase
      .from('properties')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapProperty(data);
  },

  async deleteProperty(id: string): Promise<void> {
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async publishProperty(id: string): Promise<Property> {
    return this.updateProperty(id, { status: 'published' });
  },

  async getPropertiesByType(type: string): Promise<Property[]> {
    return this.getAllProperties({ type: type as any });
  },

  async getPropertiesByRegion(region: string): Promise<Property[]> {
    return this.getAllProperties({ region });
  },

  mapProperty(data: any): Property {
    return {
      id: data.id,
      name: data.name,
      type: data.type,
      region: data.region,
      latitude: data.latitude,
      longitude: data.longitude,
      isExempted: data.is_exempted,
      category: data.category,
      description: data.description,
      amenities: data.amenities || [],
      createdBy: data.created_by,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },
};
