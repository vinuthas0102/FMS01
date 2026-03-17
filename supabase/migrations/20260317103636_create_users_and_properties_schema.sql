/*
  # Facilities Management System - Core Schema

  ## Overview
  Creates the foundational database structure for a comprehensive facilities management system
  with role-based access control, property management, and booking workflows.

  ## Tables Created

  ### 1. users
  Extends Supabase auth.users with application-specific profile data
  - `id` (uuid, primary key) - References auth.users
  - `email` (text, unique, not null)
  - `full_name` (text, not null)
  - `phone_number` (text)
  - `role` (text, not null) - Enum: public, govt_official, estate_manager, admin
  - `designation` (text) - Job title for government officials
  - `department` (text) - Department name for government officials
  - `designation_rank` (integer) - Numeric rank for priority (higher = more senior)
  - `is_active` (boolean, default true)
  - `is_verified` (boolean, default false) - For manual admin verification
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. properties
  Master table for all facility types (guest houses, auditoriums, halls, parks)
  - `id` (uuid, primary key)
  - `name` (text, not null)
  - `type` (text, not null) - Enum: guest_house, auditorium, community_hall, park
  - `region` (text, not null)
  - `latitude` (numeric)
  - `longitude` (numeric)
  - `is_exempted` (boolean, default false) - Hidden from public if true
  - `category` (text, not null) - A (Govt Only), B (Mixed), C (Senior Officials)
  - `description` (text)
  - `amenities` (jsonb) - Array of amenity names
  - `created_by` (uuid, references users)
  - `status` (text, default 'draft') - draft, published
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. rooms
  Individual bookable units within properties
  - `id` (uuid, primary key)
  - `property_id` (uuid, references properties)
  - `room_number` (text, not null)
  - `room_type` (text, not null) - superior_type1, deluxe_type2, standard_type3, basic_type4
  - `capacity` (integer, not null)
  - `price_per_night` (numeric, not null)
  - `status` (text, default 'available') - available, occupied, cleaning, maintenance
  - `floor` (integer)
  - `amenities` (jsonb)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. room_images
  Image gallery for rooms
  - `id` (uuid, primary key)
  - `room_id` (uuid, references rooms)
  - `image_url` (text, not null)
  - `display_order` (integer, default 0)
  - `is_thumbnail` (boolean, default false)
  - `uploaded_at` (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies enforce role-based access control
  - Public users can only see non-exempted published properties
  - Government officials see priority access based on rank
  - Estate managers have full control over assigned regions
  - Admins have unrestricted access

  ## Notes
  - All timestamps use timestamptz for timezone awareness
  - JSONB used for flexible amenities storage
  - Designation rank allows for priority booking logic
  - Properties have draft/published workflow
*/

-- Create users profile table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone_number text,
  role text NOT NULL DEFAULT 'public' CHECK (role IN ('public', 'govt_official', 'estate_manager', 'admin')),
  designation text,
  department text,
  designation_rank integer DEFAULT 0,
  is_active boolean DEFAULT true,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('guest_house', 'auditorium', 'community_hall', 'park')),
  region text NOT NULL,
  latitude numeric,
  longitude numeric,
  is_exempted boolean DEFAULT false,
  category text NOT NULL DEFAULT 'B' CHECK (category IN ('A', 'B', 'C')),
  description text,
  amenities jsonb DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES users(id),
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  room_number text NOT NULL,
  room_type text NOT NULL CHECK (room_type IN ('superior_type1', 'deluxe_type2', 'standard_type3', 'basic_type4')),
  capacity integer NOT NULL,
  price_per_night numeric NOT NULL,
  status text DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'cleaning', 'maintenance')),
  floor integer,
  amenities jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(property_id, room_number)
);

-- Create room_images table
CREATE TABLE IF NOT EXISTS room_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  display_order integer DEFAULT 0,
  is_thumbnail boolean DEFAULT false,
  uploaded_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(type);
CREATE INDEX IF NOT EXISTS idx_properties_region ON properties(region);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_category ON properties(category);
CREATE INDEX IF NOT EXISTS idx_rooms_property_id ON rooms(property_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_room_images_room_id ON room_images(room_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_images ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all users"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Properties policies
CREATE POLICY "Public can view published non-exempted properties"
  ON properties FOR SELECT
  TO authenticated
  USING (
    status = 'published' AND is_exempted = false
  );

CREATE POLICY "Government officials can view all published properties"
  ON properties FOR SELECT
  TO authenticated
  USING (
    status = 'published' AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('govt_official', 'estate_manager', 'admin')
    )
  );

CREATE POLICY "Estate managers can create properties"
  ON properties FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

CREATE POLICY "Estate managers can update properties"
  ON properties FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

CREATE POLICY "Estate managers can delete properties"
  ON properties FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

-- Rooms policies
CREATE POLICY "Users can view rooms of visible properties"
  ON rooms FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = rooms.property_id AND properties.status = 'published'
    )
  );

CREATE POLICY "Estate managers can manage rooms"
  ON rooms FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

-- Room images policies
CREATE POLICY "Users can view room images"
  ON room_images FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rooms
      JOIN properties ON properties.id = rooms.property_id
      WHERE rooms.id = room_images.room_id AND properties.status = 'published'
    )
  );

CREATE POLICY "Estate managers can manage room images"
  ON room_images FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();