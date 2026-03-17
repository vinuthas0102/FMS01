import {
  UserRole,
  PropertyType,
  PropertyCategory,
  PropertyStatus,
  RoomType,
  RoomStatus,
  BookingStatus,
  BookingType,
  EventType,
  PaymentStatus,
  AddonType,
  AuditAction,
} from './enums';

export * from './enums';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: UserRole;
  designation?: string;
  department?: string;
  designationRank: number;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  name: string;
  type: PropertyType;
  region: string;
  latitude?: number;
  longitude?: number;
  isExempted: boolean;
  category: PropertyCategory;
  description?: string;
  amenities: string[];
  createdBy?: string;
  status: PropertyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  roomType: RoomType;
  capacity: number;
  pricePerNight: number;
  status: RoomStatus;
  floor?: number;
  amenities: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RoomImage {
  id: string;
  roomId: string;
  imageUrl: string;
  displayOrder: number;
  isThumbnail: boolean;
  uploadedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  propertyId: string;
  roomId?: string;
  requestedRoomCategory: RoomType;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  status: BookingStatus;
  bookingType: BookingType;
  eventType?: EventType;
  expectedAttendance?: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentExempted: boolean;
  managerNotes?: string;
  otpCode?: string;
  otpVerified: boolean;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingAddon {
  id: string;
  bookingId: string;
  addonType: AddonType;
  quantity: number;
  price: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  userId?: string;
  action: AuditAction;
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
  ipAddress?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  role?: UserRole;
  designation?: string;
  department?: string;
  designationRank?: number;
}

export interface PropertyCreateDTO {
  name: string;
  type: PropertyType;
  region: string;
  latitude?: number;
  longitude?: number;
  isExempted: boolean;
  category: PropertyCategory;
  description?: string;
  amenities: string[];
  status?: PropertyStatus;
}

export interface RoomCreateDTO {
  propertyId: string;
  roomNumber: string;
  roomType: RoomType;
  capacity: number;
  pricePerNight: number;
  floor?: number;
  amenities: string[];
}

export interface BookingCreateDTO {
  propertyId: string;
  requestedRoomCategory: RoomType;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  bookingType: BookingType;
  eventType?: EventType;
  expectedAttendance?: number;
  specialRequests?: string;
  addons?: Array<{
    addonType: AddonType;
    quantity: number;
    price: number;
  }>;
}

export interface RoomAssignmentDTO {
  bookingId: string;
  roomId: string;
  managerNotes?: string;
}

export interface PropertyFilter {
  type?: PropertyType;
  region?: string;
  category?: PropertyCategory;
  searchQuery?: string;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  checkInDate?: string;
  checkOutDate?: string;
}

export interface DashboardMetrics {
  pendingApprovals: number;
  todayCheckIns: number;
  cleaningAlerts: number;
  occupancyRate: number;
  totalRevenue: number;
  totalBookings: number;
}

export interface RoomWithImages extends Room {
  images: RoomImage[];
  property?: Property;
}

export interface BookingWithDetails extends Booking {
  user?: User;
  property?: Property;
  room?: Room;
  addons?: BookingAddon[];
}

export interface PropertyWithRooms extends Property {
  rooms: Room[];
  availableRooms?: number;
}
