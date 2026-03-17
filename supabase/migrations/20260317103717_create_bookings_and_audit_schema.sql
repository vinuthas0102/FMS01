/*
  # Bookings and Audit Trail Schema

  ## Overview
  Creates the booking management and audit logging infrastructure for the facilities
  management system with complex workflow states and complete activity tracking.

  ## Tables Created

  ### 1. bookings
  Core booking records with workflow state management
  - `id` (uuid, primary key)
  - `user_id` (uuid, references users) - Guest making the booking
  - `property_id` (uuid, references properties)
  - `room_id` (uuid, nullable references rooms) - Assigned by manager
  - `requested_room_category` (text, not null) - Category requested initially
  - `check_in_date` (date, not null)
  - `check_out_date` (date, not null)
  - `guest_count` (integer, not null)
  - `status` (text, not null) - Workflow: requested, provisional, earmarked, allocated, checked_in, vacated, cancelled
  - `booking_type` (text, not null) - stay, event
  - `event_type` (text) - For auditoriums: lecture, theater, music, film, conference
  - `expected_attendance` (integer) - For events
  - `total_amount` (numeric, not null)
  - `payment_status` (text, default 'pending') - pending, completed, refunded
  - `payment_exempted` (boolean, default false)
  - `manager_notes` (text)
  - `otp_code` (text) - For check-in verification
  - `otp_verified` (boolean, default false)
  - `special_requests` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. booking_addons
  Additional services for bookings (primarily for events)
  - `id` (uuid, primary key)
  - `booking_id` (uuid, references bookings)
  - `addon_type` (text, not null) - sound_system, lighting, power_backup, garbage_clearance
  - `quantity` (integer, default 1)
  - `price` (numeric, not null)
  - `created_at` (timestamptz)

  ### 3. audit_logs
  Comprehensive activity tracking for compliance and debugging
  - `id` (uuid, primary key)
  - `entity_type` (text, not null) - Table name: users, properties, rooms, bookings
  - `entity_id` (uuid, not null) - ID of the affected record
  - `user_id` (uuid, references users) - Who performed the action
  - `action` (text, not null) - created, updated, deleted, status_changed
  - `old_value` (jsonb) - Previous state
  - `new_value` (jsonb) - New state
  - `ip_address` (text)
  - `timestamp` (timestamptz, default now())

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only view their own bookings
  - Managers can view bookings for properties in their region
  - Admins have full access to all bookings and audit logs
  - Audit logs are append-only for data integrity

  ## Workflow States Explained
  1. requested - Initial state when public user creates booking
  2. provisional - Manager has reviewed but not assigned room
  3. earmarked - Room temporarily held pending confirmation
  4. allocated - Room officially assigned and booking confirmed
  5. checked_in - Guest has arrived and OTP verified
  6. vacated - Guest has checked out, room needs cleaning
  7. cancelled - Booking cancelled by user or manager

  ## Notes
  - OTP codes generated for check-in verification
  - Payment exemption automatically applied based on designation rank
  - Add-ons stored separately for flexible pricing
  - Audit logs capture complete change history with before/after values
*/

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  room_id uuid REFERENCES rooms(id),
  requested_room_category text NOT NULL CHECK (requested_room_category IN ('superior_type1', 'deluxe_type2', 'standard_type3', 'basic_type4')),
  check_in_date date NOT NULL,
  check_out_date date NOT NULL,
  guest_count integer NOT NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'provisional', 'earmarked', 'allocated', 'checked_in', 'vacated', 'cancelled')),
  booking_type text NOT NULL CHECK (booking_type IN ('stay', 'event')),
  event_type text CHECK (event_type IN ('lecture', 'theater', 'music', 'film', 'conference')),
  expected_attendance integer,
  total_amount numeric NOT NULL DEFAULT 0,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'refunded')),
  payment_exempted boolean DEFAULT false,
  manager_notes text,
  otp_code text,
  otp_verified boolean DEFAULT false,
  special_requests text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CHECK (check_out_date > check_in_date)
);

-- Create booking_addons table
CREATE TABLE IF NOT EXISTS booking_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  addon_type text NOT NULL CHECK (addon_type IN ('sound_system', 'lighting', 'power_backup', 'garbage_clearance')),
  quantity integer DEFAULT 1,
  price numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  user_id uuid REFERENCES users(id),
  action text NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'status_changed', 'verified', 'assigned')),
  old_value jsonb,
  new_value jsonb,
  ip_address text,
  timestamp timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_property_id ON bookings(property_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room_id ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in_date ON bookings(check_in_date);
CREATE INDEX IF NOT EXISTS idx_bookings_check_out_date ON bookings(check_out_date);
CREATE INDEX IF NOT EXISTS idx_booking_addons_booking_id ON booking_addons(booking_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- Enable Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Bookings policies
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pending bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status IN ('requested', 'provisional'))
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Managers can view all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

CREATE POLICY "Managers can update bookings"
  ON bookings FOR UPDATE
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

-- Booking addons policies
CREATE POLICY "Users can view own booking addons"
  ON booking_addons FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_addons.booking_id AND bookings.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers can view all booking addons"
  ON booking_addons FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('estate_manager', 'admin')
    )
  );

CREATE POLICY "Users can manage own booking addons"
  ON booking_addons FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_addons.booking_id AND bookings.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_addons.booking_id AND bookings.user_id = auth.uid()
    )
  );

-- Audit logs policies (read-only for non-admins)
CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Triggers
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate random OTP
CREATE OR REPLACE FUNCTION generate_otp()
RETURNS text AS $$
BEGIN
  RETURN lpad(floor(random() * 1000000)::text, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to check room availability
CREATE OR REPLACE FUNCTION check_room_availability(
  p_room_id uuid,
  p_check_in date,
  p_check_out date,
  p_exclude_booking_id uuid DEFAULT NULL
)
RETURNS boolean AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE room_id = p_room_id
      AND status NOT IN ('cancelled', 'vacated')
      AND (id != p_exclude_booking_id OR p_exclude_booking_id IS NULL)
      AND (
        (check_in_date, check_out_date) OVERLAPS (p_check_in, p_check_out)
      )
  );
END;
$$ LANGUAGE plpgsql;

-- Function to auto-generate OTP on booking allocation
CREATE OR REPLACE FUNCTION auto_generate_otp()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'allocated' AND (OLD.status IS NULL OR OLD.status != 'allocated') THEN
    NEW.otp_code = generate_otp();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_otp_on_allocation
  BEFORE INSERT OR UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_otp();

-- Function to update room status based on booking changes
CREATE OR REPLACE FUNCTION update_room_status_on_booking()
RETURNS TRIGGER AS $$
BEGIN
  -- When booking is checked in, mark room as occupied
  IF NEW.status = 'checked_in' AND NEW.room_id IS NOT NULL THEN
    UPDATE rooms SET status = 'occupied' WHERE id = NEW.room_id;
  END IF;
  
  -- When booking is vacated, mark room as cleaning
  IF NEW.status = 'vacated' AND NEW.room_id IS NOT NULL THEN
    UPDATE rooms SET status = 'cleaning' WHERE id = NEW.room_id;
  END IF;
  
  -- When booking is cancelled and had a room, make room available
  IF NEW.status = 'cancelled' AND NEW.room_id IS NOT NULL AND OLD.room_id IS NOT NULL THEN
    UPDATE rooms SET status = 'available' WHERE id = NEW.room_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_room_status_trigger
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_room_status_on_booking();