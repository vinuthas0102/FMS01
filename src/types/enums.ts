export enum UserRole {
  PUBLIC = 'public',
  GOVT_OFFICIAL = 'govt_official',
  ESTATE_MANAGER = 'estate_manager',
  ADMIN = 'admin',
}

export enum PropertyType {
  GUEST_HOUSE = 'guest_house',
  AUDITORIUM = 'auditorium',
  COMMUNITY_HALL = 'community_hall',
  PARK = 'park',
}

export enum PropertyCategory {
  A = 'A',
  B = 'B',
  C = 'C',
}

export enum PropertyStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

export enum RoomType {
  SUPERIOR_TYPE1 = 'superior_type1',
  DELUXE_TYPE2 = 'deluxe_type2',
  STANDARD_TYPE3 = 'standard_type3',
  BASIC_TYPE4 = 'basic_type4',
}

export enum RoomStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  CLEANING = 'cleaning',
  MAINTENANCE = 'maintenance',
}

export enum BookingStatus {
  REQUESTED = 'requested',
  PROVISIONAL = 'provisional',
  EARMARKED = 'earmarked',
  ALLOCATED = 'allocated',
  CHECKED_IN = 'checked_in',
  VACATED = 'vacated',
  CANCELLED = 'cancelled',
}

export enum BookingType {
  STAY = 'stay',
  EVENT = 'event',
}

export enum EventType {
  LECTURE = 'lecture',
  THEATER = 'theater',
  MUSIC = 'music',
  FILM = 'film',
  CONFERENCE = 'conference',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  REFUNDED = 'refunded',
}

export enum AddonType {
  SOUND_SYSTEM = 'sound_system',
  LIGHTING = 'lighting',
  POWER_BACKUP = 'power_backup',
  GARBAGE_CLEARANCE = 'garbage_clearance',
}

export enum AuditAction {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  STATUS_CHANGED = 'status_changed',
  VERIFIED = 'verified',
  ASSIGNED = 'assigned',
}
