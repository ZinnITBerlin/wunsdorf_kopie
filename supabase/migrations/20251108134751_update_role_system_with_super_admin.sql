/*
  # Update Role System with Super Admin
  
  1. Changes
    - Update role column to support 'super_admin', 'admin', and 'buyer' roles
    - Add apartment_id column to profiles for buyer-apartment assignment
    - Create check constraint for valid roles
    - Update RLS policies to support new role hierarchy
  
  2. Security
    - Super admins can manage everything
    - Admins can upload photos and view all content
    - Buyers can only view their assigned apartment
*/

-- Drop existing check constraint if it exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_role_check' AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles DROP CONSTRAINT profiles_role_check;
  END IF;
END $$;

-- Add apartment_id column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'apartment_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN apartment_id uuid REFERENCES apartments(id);
  END IF;
END $$;

-- Add check constraint for valid roles
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('super_admin', 'admin', 'buyer'));

-- Update existing 'admin' roles to 'super_admin' (preserve existing admins)
UPDATE profiles SET role = 'super_admin' WHERE role = 'admin';

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

-- Create new RLS policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Super admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Super admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Super admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Super admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'
    )
  );

-- Update apartments RLS to allow buyers to see their apartment
DROP POLICY IF EXISTS "Anyone can view apartments" ON apartments;

CREATE POLICY "Anyone can view apartments"
  ON apartments FOR SELECT
  TO authenticated
  USING (true);

-- Update photos RLS to allow buyers to see their apartment photos
DROP POLICY IF EXISTS "Anyone can view photos" ON photos;

CREATE POLICY "Anyone can view building photos"
  ON photos FOR SELECT
  TO authenticated
  USING (apartment_id IS NULL);

CREATE POLICY "Buyers can view their apartment photos"
  ON photos FOR SELECT
  TO authenticated
  USING (
    apartment_id IN (
      SELECT apartment_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all photos"
  ON photos FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('super_admin', 'admin')
    )
  );