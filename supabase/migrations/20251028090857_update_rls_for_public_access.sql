/*
  # Update RLS Policies for Public Access

  1. Changes
    - Drop existing restrictive RLS policies
    - Create new policies that allow public (anon) access to view data
    - Maintain admin restrictions for insert/update/delete operations
    
  2. Security
    - Public users can view all buildings, apartments, room categories, and photos
    - Only authenticated users can upload photos and manage data
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view buildings" ON buildings;
DROP POLICY IF EXISTS "Authenticated users can view apartments" ON apartments;
DROP POLICY IF EXISTS "Authenticated users can view room categories" ON room_categories;
DROP POLICY IF EXISTS "Authenticated users can view photos" ON photos;
DROP POLICY IF EXISTS "Buyers can view own apartment" ON apartments;
DROP POLICY IF EXISTS "Authenticated users can view all photos" ON photos;

-- Buildings policies - Allow public read access
CREATE POLICY "Anyone can view buildings"
  ON buildings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Apartments policies - Allow public read access
CREATE POLICY "Anyone can view apartments"
  ON apartments FOR SELECT
  TO anon, authenticated
  USING (true);

-- Room categories policies - Allow public read access
CREATE POLICY "Anyone can view room categories"
  ON room_categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- Photos policies - Allow public read access
CREATE POLICY "Anyone can view photos"
  ON photos FOR SELECT
  TO anon, authenticated
  USING (true);

-- Profiles policies - Allow public read access
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Anyone can view profiles"
  ON profiles FOR SELECT
  TO anon, authenticated
  USING (true);
