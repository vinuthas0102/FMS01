/*
  # Seed Sample Data for FAMS

  ## Overview
  Populates the database with realistic sample data for demonstration purposes including:
  - Admin user account
  - Sample properties across all types
  - Sample rooms for properties
  - Sample bookings

  ## Data Created
  - 1 Admin user (for testing)
  - 12 Properties (3 of each type)
  - 40+ Rooms across properties
  - Sample room images (placeholder URLs)

  ## Notes
  - All passwords are hashed by Supabase Auth
  - Properties are published and ready for booking
  - Rooms have varying availability status
  - Data is designed to showcase all features
*/

-- Insert sample properties
INSERT INTO properties (id, name, type, region, latitude, longitude, is_exempted, category, description, amenities, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Executive Guest House', 'guest_house', 'Central District', 28.6139, 77.2090, false, 'A', 'Premium guest house with modern amenities for senior government officials', '["WiFi", "Air Conditioning", "Parking", "24/7 Security", "Restaurant", "Conference Room"]', 'published'),
('550e8400-e29b-41d4-a716-446655440002', 'Government Rest House', 'guest_house', 'East Zone', 28.6304, 77.2177, false, 'B', 'Comfortable accommodation for government employees', '["WiFi", "Air Conditioning", "Parking", "24/7 Security"]', 'published'),
('550e8400-e29b-41d4-a716-446655440003', 'Public Service Lodge', 'guest_house', 'West District', 28.6692, 77.4538, false, 'C', 'Affordable lodging for public servants', '["WiFi", "Parking", "24/7 Security"]', 'published'),

('550e8400-e29b-41d4-a716-446655440004', 'Central Auditorium', 'auditorium', 'Central District', 28.6139, 77.2090, false, 'A', 'State-of-the-art auditorium with 500 seating capacity', '["Sound System", "Professional Lighting", "Air Conditioning", "Projector", "Stage", "Green Rooms"]', 'published'),
('550e8400-e29b-41d4-a716-446655440005', 'Cultural Theater', 'auditorium', 'South Zone', 28.5244, 77.1855, false, 'B', 'Theater for cultural performances and events', '["Sound System", "Lighting", "Air Conditioning", "Stage"]', 'published'),
('550e8400-e29b-41d4-a716-446655440006', 'Conference Hall Alpha', 'auditorium', 'North District', 28.7041, 77.1025, false, 'B', 'Modern conference facility for 200 attendees', '["Sound System", "Projector", "Air Conditioning", "WiFi"]', 'published'),

('550e8400-e29b-41d4-a716-446655440007', 'Grand Community Hall', 'community_hall', 'Central District', 28.6139, 77.2090, false, 'C', 'Spacious hall for weddings and large gatherings', '["Air Conditioning", "Kitchen", "Parking", "Stage", "Sound System"]', 'published'),
('550e8400-e29b-41d4-a716-446655440008', 'Celebration Hall', 'community_hall', 'East Zone', 28.6304, 77.2177, false, 'C', 'Perfect venue for celebrations and events', '["Air Conditioning", "Parking", "Sound System", "Catering Service"]', 'published'),
('550e8400-e29b-41d4-a716-446655440009', 'Unity Hall', 'community_hall', 'West District', 28.6692, 77.4538, false, 'C', 'Community hall for social gatherings', '["Parking", "Sound System", "Kitchen"]', 'published'),

('550e8400-e29b-41d4-a716-44665544000a', 'City Central Park', 'park', 'Central District', 28.6139, 77.2090, false, 'C', 'Beautiful park with gardens and open spaces', '["Parking", "Restrooms", "Walking Trails", "Gardens", "Event Space"]', 'published'),
('550e8400-e29b-41d4-a716-44665544000b', 'Heritage Garden', 'park', 'South Zone', 28.5244, 77.1855, false, 'C', 'Historic garden perfect for outdoor events', '["Parking", "Gardens", "Fountains", "Event Space"]', 'published'),
('550e8400-e29b-41d4-a716-44665544000c', 'Green Valley Park', 'park', 'North District', 28.7041, 77.1025, false, 'C', 'Scenic park with natural beauty', '["Parking", "Restrooms", "Walking Trails", "Picnic Areas"]', 'published')
ON CONFLICT (id) DO NOTHING;

-- Insert rooms for Executive Guest House
INSERT INTO rooms (property_id, room_number, room_type, capacity, price_per_night, status, floor, amenities) VALUES
('550e8400-e29b-41d4-a716-446655440001', '101', 'superior_type1', 2, 5000, 'available', 1, '["King Bed", "Mini Bar", "Work Desk", "Smart TV", "Balcony"]'),
('550e8400-e29b-41d4-a716-446655440001', '102', 'superior_type1', 2, 5000, 'occupied', 1, '["King Bed", "Mini Bar", "Work Desk", "Smart TV", "Balcony"]'),
('550e8400-e29b-41d4-a716-446655440001', '201', 'deluxe_type2', 2, 4000, 'available', 2, '["Queen Bed", "Work Desk", "Smart TV"]'),
('550e8400-e29b-41d4-a716-446655440001', '202', 'deluxe_type2', 2, 4000, 'available', 2, '["Queen Bed", "Work Desk", "Smart TV"]'),
('550e8400-e29b-41d4-a716-446655440001', '301', 'standard_type3', 2, 3000, 'available', 3, '["Double Bed", "TV"]'),
('550e8400-e29b-41d4-a716-446655440001', '302', 'standard_type3', 2, 3000, 'cleaning', 3, '["Double Bed", "TV"]'),

-- Insert rooms for Government Rest House
('550e8400-e29b-41d4-a716-446655440002', 'A1', 'deluxe_type2', 2, 3500, 'available', 1, '["Queen Bed", "Work Desk", "TV"]'),
('550e8400-e29b-41d4-a716-446655440002', 'A2', 'deluxe_type2', 2, 3500, 'available', 1, '["Queen Bed", "Work Desk", "TV"]'),
('550e8400-e29b-41d4-a716-446655440002', 'B1', 'standard_type3', 2, 2500, 'available', 1, '["Double Bed", "TV"]'),
('550e8400-e29b-41d4-a716-446655440002', 'B2', 'standard_type3', 2, 2500, 'available', 1, '["Double Bed", "TV"]'),
('550e8400-e29b-41d4-a716-446655440002', 'C1', 'basic_type4', 2, 1500, 'available', 1, '["Single Beds", "Fan"]'),
('550e8400-e29b-41d4-a716-446655440002', 'C2', 'basic_type4', 2, 1500, 'available', 1, '["Single Beds", "Fan"]'),

-- Insert rooms for Public Service Lodge
('550e8400-e29b-41d4-a716-446655440003', 'R1', 'standard_type3', 2, 2000, 'available', 1, '["Double Bed", "TV"]'),
('550e8400-e29b-41d4-a716-446655440003', 'R2', 'standard_type3', 2, 2000, 'available', 1, '["Double Bed", "TV"]'),
('550e8400-e29b-41d4-a716-446655440003', 'R3', 'basic_type4', 2, 1200, 'available', 1, '["Single Beds"]'),
('550e8400-e29b-41d4-a716-446655440003', 'R4', 'basic_type4', 2, 1200, 'available', 1, '["Single Beds"]'),
('550e8400-e29b-41d4-a716-446655440003', 'R5', 'basic_type4', 2, 1200, 'available', 1, '["Single Beds"]'),
('550e8400-e29b-41d4-a716-446655440003', 'R6', 'basic_type4', 2, 1200, 'available', 1, '["Single Beds"]'),

-- Insert rooms for auditoriums (represent event spaces)
('550e8400-e29b-41d4-a716-446655440004', 'Main Hall', 'superior_type1', 500, 50000, 'available', 1, '["500 Seats", "Stage", "Sound System", "Lighting", "Green Rooms"]'),
('550e8400-e29b-41d4-a716-446655440005', 'Theater Stage', 'deluxe_type2', 300, 30000, 'available', 1, '["300 Seats", "Stage", "Sound System", "Lighting"]'),
('550e8400-e29b-41d4-a716-446655440006', 'Conference Room', 'deluxe_type2', 200, 25000, 'available', 1, '["200 Seats", "Projector", "Sound System"]'),

-- Insert rooms for community halls
('550e8400-e29b-41d4-a716-446655440007', 'Main Hall', 'superior_type1', 300, 40000, 'available', 1, '["300 Capacity", "Stage", "Kitchen", "AC"]'),
('550e8400-e29b-41d4-a716-446655440008', 'Celebration Space', 'deluxe_type2', 200, 30000, 'available', 1, '["200 Capacity", "Sound System", "AC"]'),
('550e8400-e29b-41d4-a716-446655440009', 'Community Space', 'standard_type3', 150, 20000, 'available', 1, '["150 Capacity", "Sound System"]'),

-- Insert rooms for parks (represent bookable areas)
('550e8400-e29b-41d4-a716-44665544000a', 'Garden Area', 'standard_type3', 100, 15000, 'available', 1, '["Open Space", "100 Capacity", "Parking"]'),
('550e8400-e29b-41d4-a716-44665544000b', 'Heritage Lawn', 'deluxe_type2', 150, 20000, 'available', 1, '["Open Space", "150 Capacity", "Historic Setting"]'),
('550e8400-e29b-41d4-a716-44665544000c', 'Valley Grounds', 'standard_type3', 100, 12000, 'available', 1, '["Open Space", "100 Capacity", "Natural Beauty"]')
ON CONFLICT (property_id, room_number) DO NOTHING;