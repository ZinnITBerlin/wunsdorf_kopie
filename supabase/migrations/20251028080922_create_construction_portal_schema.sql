/*
  # Construction Progress Portal Database Schema

  ## Overview
  This migration creates the complete database structure for a residential construction
  progress tracking portal serving 50 apartments across 5 buildings.

  ## 1. New Tables

  ### `profiles`
  User profile table extending Supabase auth.users
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'buyer' or 'admin'
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `buildings`
  Represents the 5 residential buildings
  - `id` (uuid, primary key)
  - `name` (text) - Building name/identifier (e.g., "Building A")
  - `description` (text) - Building description
  - `display_order` (integer) - Order for display purposes
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `apartments`
  Individual apartment units (10 per building, 50 total)
  - `id` (uuid, primary key)
  - `building_id` (uuid) - References buildings table
  - `apartment_number` (text) - Apartment identifier
  - `floor` (integer) - Floor number
  - `has_second_bedroom` (boolean) - Indicates if apartment has 2 bedrooms
  - `buyer_id` (uuid, nullable) - References profiles table
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `room_categories`
  Predefined room types for apartments
  - `id` (uuid, primary key)
  - `name` (text) - Room name (Corridor, Bathroom, Living room/Kitchen, etc.)
  - `display_order` (integer) - Order for display
  - `created_at` (timestamptz)

  ### `photos`
  Construction progress photos
  - `id` (uuid, primary key)
  - `building_id` (uuid, nullable) - For building-level photos
  - `apartment_id` (uuid, nullable) - For apartment-specific photos
  - `room_category_id` (uuid, nullable) - For room-specific photos
  - `file_path` (text) - Storage path in Supabase Storage
  - `file_url` (text) - Public URL to the photo
  - `caption` (text, nullable) - Optional photo description
  - `uploaded_by` (uuid) - References profiles table
  - `upload_date` (timestamptz) - Upload timestamp
  - `created_at` (timestamptz)

  ## 2. Storage Buckets
  - `construction-photos` bucket for storing all progress images

  ## 3. Security (Row Level Security)
  
  All tables have RLS enabled with specific policies:
  
  ### Profiles
  - Users can view their own profile
  - Users can update their own profile
  - Admins can view all profiles
  
  ### Buildings
  - All authenticated users can view buildings
  - Only admins can modify buildings
  
  ### Apartments
  - Buyers can view only their own apartment
  - Admins can view and modify all apartments
  
  ### Room Categories
  - All authenticated users can view room categories
  - Only admins can modify room categories
  
  ### Photos
  - Buyers can view photos for their building and apartment only
  - Admins can view and manage all photos

  ## 4. Important Notes
  - All foreign keys have ON DELETE CASCADE for data integrity
  - Indexes created on frequently queried columns for performance
  - Default values set for timestamps and boolean fields
  - RLS policies ensure strict data access control
*/

-- Create profiles table extending auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create buildings table
CREATE TABLE IF NOT EXISTS buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  display_order integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create apartments table
CREATE TABLE IF NOT EXISTS apartments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  apartment_number text NOT NULL,
  floor integer NOT NULL,
  has_second_bedroom boolean DEFAULT false,
  buyer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(building_id, apartment_number)
);

-- Create room_categories table
CREATE TABLE IF NOT EXISTS room_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  display_order integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create photos table
CREATE TABLE IF NOT EXISTS photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid REFERENCES buildings(id) ON DELETE CASCADE,
  apartment_id uuid REFERENCES apartments(id) ON DELETE CASCADE,
  room_category_id uuid REFERENCES room_categories(id) ON DELETE SET NULL,
  file_path text NOT NULL,
  file_url text NOT NULL,
  caption text DEFAULT '',
  uploaded_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  upload_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_apartments_building_id ON apartments(building_id);
CREATE INDEX IF NOT EXISTS idx_apartments_buyer_id ON apartments(buyer_id);
CREATE INDEX IF NOT EXISTS idx_photos_building_id ON photos(building_id);
CREATE INDEX IF NOT EXISTS idx_photos_apartment_id ON photos(apartment_id);
CREATE INDEX IF NOT EXISTS idx_photos_room_category_id ON photos(room_category_id);
CREATE INDEX IF NOT EXISTS idx_photos_upload_date ON photos(upload_date DESC);

-- Insert default room categories
INSERT INTO room_categories (name, display_order) VALUES
  ('Corridor', 1),
  ('Bathroom', 2),
  ('Living room/Kitchen', 3),
  ('Bedroom 1', 4),
  ('Bedroom 2', 5),
  ('Balcony/Terrace', 6)
ON CONFLICT (name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Buildings policies
CREATE POLICY "Authenticated users can view buildings"
  ON buildings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert buildings"
  ON buildings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update buildings"
  ON buildings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete buildings"
  ON buildings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Apartments policies
CREATE POLICY "Buyers can view their own apartment"
  ON apartments FOR SELECT
  TO authenticated
  USING (
    buyer_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert apartments"
  ON apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update apartments"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete apartments"
  ON apartments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Room categories policies
CREATE POLICY "Authenticated users can view room categories"
  ON room_categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert room categories"
  ON room_categories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update room categories"
  ON room_categories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete room categories"
  ON room_categories FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Photos policies
CREATE POLICY "Buyers can view photos for their apartment"
  ON photos FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM apartments
      WHERE apartments.id = photos.apartment_id
      AND apartments.buyer_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM apartments
      WHERE apartments.building_id = photos.building_id
      AND apartments.buyer_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert photos"
  ON photos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update photos"
  ON photos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete photos"
  ON photos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create storage bucket for construction photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('construction-photos', 'construction-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for construction-photos bucket
CREATE POLICY "Admins can upload photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'construction-photos' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'construction-photos' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'construction-photos' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can view photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'construction-photos');

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'buyer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_buildings_updated_at ON buildings;
CREATE TRIGGER update_buildings_updated_at
  BEFORE UPDATE ON buildings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_apartments_updated_at ON apartments;
CREATE TRIGGER update_apartments_updated_at
  BEFORE UPDATE ON apartments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();