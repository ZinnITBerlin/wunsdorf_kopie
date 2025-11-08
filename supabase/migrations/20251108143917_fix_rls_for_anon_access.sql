/*
  # Fix RLS Policies for Anonymous Access
  
  1. Changes
    - Drop existing restrictive SELECT policies that only allow authenticated users
    - Create new policies that allow both anonymous (anon) and authenticated users to view data
    - This enables the buyer dashboard to work without authentication
    
  2. Security
    - Anonymous users can view all buildings, apartments, room categories, and photos
    - Only authenticated admins can modify data
*/

-- Drop existing restrictive SELECT policies
DROP POLICY IF EXISTS "Authenticated users can view buildings" ON buildings;
DROP POLICY IF EXISTS "Anyone can view apartments" ON apartments;
DROP POLICY IF EXISTS "Buyers can view their own apartment" ON apartments;
DROP POLICY IF EXISTS "Authenticated users can view room categories" ON room_categories;
DROP POLICY IF EXISTS "Admins can view all photos" ON photos;
DROP POLICY IF EXISTS "Anyone can view building photos" ON photos;
DROP POLICY IF EXISTS "Buyers can view photos for their apartment" ON photos;
DROP POLICY IF EXISTS "Buyers can view their apartment photos" ON photos;

-- Buildings: Allow anyone (anon + authenticated) to view
CREATE POLICY "Public can view buildings"
  ON buildings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Apartments: Allow anyone (anon + authenticated) to view
CREATE POLICY "Public can view apartments"
  ON apartments FOR SELECT
  TO anon, authenticated
  USING (true);

-- Room categories: Allow anyone (anon + authenticated) to view
CREATE POLICY "Public can view room categories"
  ON room_categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- Photos: Allow anyone (anon + authenticated) to view
CREATE POLICY "Public can view photos"
  ON photos FOR SELECT
  TO anon, authenticated
  USING (true);
