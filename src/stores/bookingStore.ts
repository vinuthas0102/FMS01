import { create } from 'zustand';
import { Property, RoomType, BookingType, EventType, AddonType } from '../types';

interface BookingAddon {
  addonType: AddonType;
  quantity: number;
  price: number;
}

interface BookingState {
  currentStep: number;
  selectedProperty: Property | null;
  checkInDate: string | null;
  checkOutDate: string | null;
  guestCount: number;
  requestedRoomCategory: RoomType | null;
  bookingType: BookingType;
  eventType: EventType | null;
  expectedAttendance: number;
  specialRequests: string;
  addons: BookingAddon[];
  setCurrentStep: (step: number) => void;
  setSelectedProperty: (property: Property | null) => void;
  setCheckInDate: (date: string | null) => void;
  setCheckOutDate: (date: string | null) => void;
  setGuestCount: (count: number) => void;
  setRequestedRoomCategory: (category: RoomType | null) => void;
  setBookingType: (type: BookingType) => void;
  setEventType: (type: EventType | null) => void;
  setExpectedAttendance: (attendance: number) => void;
  setSpecialRequests: (requests: string) => void;
  addAddon: (addon: BookingAddon) => void;
  removeAddon: (addonType: AddonType) => void;
  updateAddon: (addonType: AddonType, quantity: number) => void;
  resetBooking: () => void;
  getTotalAmount: () => number;
}

const initialState = {
  currentStep: 1,
  selectedProperty: null,
  checkInDate: null,
  checkOutDate: null,
  guestCount: 1,
  requestedRoomCategory: null,
  bookingType: BookingType.STAY,
  eventType: null,
  expectedAttendance: 0,
  specialRequests: '',
  addons: [],
};

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initialState,

  setCurrentStep: (step) => set({ currentStep: step }),

  setSelectedProperty: (property) => set({ selectedProperty: property }),

  setCheckInDate: (date) => set({ checkInDate: date }),

  setCheckOutDate: (date) => set({ checkOutDate: date }),

  setGuestCount: (count) => set({ guestCount: count }),

  setRequestedRoomCategory: (category) => set({ requestedRoomCategory: category }),

  setBookingType: (type) => set({ bookingType: type }),

  setEventType: (type) => set({ eventType: type }),

  setExpectedAttendance: (attendance) => set({ expectedAttendance: attendance }),

  setSpecialRequests: (requests) => set({ specialRequests: requests }),

  addAddon: (addon) =>
    set((state) => ({
      addons: [...state.addons, addon],
    })),

  removeAddon: (addonType) =>
    set((state) => ({
      addons: state.addons.filter((a) => a.addonType !== addonType),
    })),

  updateAddon: (addonType, quantity) =>
    set((state) => ({
      addons: state.addons.map((a) =>
        a.addonType === addonType ? { ...a, quantity } : a
      ),
    })),

  resetBooking: () => set(initialState),

  getTotalAmount: () => {
    const { addons } = get();
    return addons.reduce((total, addon) => total + addon.price * addon.quantity, 0);
  },
}));
