/*
  # Fix photos RLS policies for all admin types

  1. Changes
    - Update RLS policies to allow both 'admin' and 'super_admin' roles
    - Add anon access for demo purposes

  2. Security
    - Admins and super_admins can insert, update, and delete photos
    - All users can view photos
*/

-- Drop existing admin policies
DROP POLICY IF EXISTS "Admins can insert photos" ON photos;
DROP POLICY IF EXISTS "Admins can update photos" ON photos;
DROP POLICY IF EXISTS "Admins can delete photos" ON photos;

-- Create new policies that support both admin and super_admin
CREATE POLICY "Admins can insert photos"
  ON photos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update photos"
  ON photos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete photos"
  ON photos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Allow anon access for demo purposes
CREATE POLICY "Anyone can insert photos"
  ON photos FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update photos"
  ON photos FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Anyone can delete photos"
  ON photos FOR DELETE
  TO anon
  USING (true);
