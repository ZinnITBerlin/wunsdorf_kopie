/*
  # Allow Public Photo Uploads

  1. Changes
    - Add policies to allow anyone to insert, update, and delete photos
    
  2. Security
    - Public users can insert photos (for demo purposes)
    - Public users can update photos
    - Public users can delete photos
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Admins can insert photos" ON photos;
DROP POLICY IF EXISTS "Admins can update photos" ON photos;
DROP POLICY IF EXISTS "Admins can delete photos" ON photos;

-- Allow anyone to insert photos
CREATE POLICY "Anyone can insert photos"
  ON photos FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to update photos
CREATE POLICY "Anyone can update photos"
  ON photos FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Allow anyone to delete photos
CREATE POLICY "Anyone can delete photos"
  ON photos FOR DELETE
  TO anon, authenticated
  USING (true);
