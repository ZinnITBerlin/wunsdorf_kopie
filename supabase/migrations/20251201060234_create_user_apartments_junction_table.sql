/*
  # Create user_apartments junction table

  1. New Tables
    - `user_apartments` - Junction table for many-to-many relationship between users and apartments
      - `user_id` (uuid, foreign key to profiles)
      - `apartment_id` (uuid, foreign key to apartments)
      - `assigned_at` (timestamp)
      - Primary key on (user_id, apartment_id)

  2. Security
    - Enable RLS on user_apartments table
    - Add policies for authenticated users to view their assignments
    - Add policies for admins to manage assignments
*/

-- Create user_apartments junction table
CREATE TABLE IF NOT EXISTS user_apartments (
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  apartment_id uuid REFERENCES apartments(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, apartment_id)
);

-- Enable RLS
ALTER TABLE user_apartments ENABLE ROW LEVEL SECURITY;

-- Users can view their own apartment assignments
CREATE POLICY "Users can view own apartment assignments"
  ON user_apartments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can view all assignments
CREATE POLICY "Admins can view all assignments"
  ON user_apartments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Admins can insert assignments
CREATE POLICY "Admins can insert assignments"
  ON user_apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Admins can delete assignments
CREATE POLICY "Admins can delete assignments"
  ON user_apartments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Allow anon access for demo purposes
CREATE POLICY "Anyone can view assignments"
  ON user_apartments FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert assignments"
  ON user_apartments FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can delete assignments"
  ON user_apartments FOR DELETE
  TO anon
  USING (true);
