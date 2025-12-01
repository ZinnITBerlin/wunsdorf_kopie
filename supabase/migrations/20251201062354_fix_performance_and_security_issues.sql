/*
  # Fix Performance and Security Issues

  1. Add Missing Indexes
    - Add indexes for foreign keys on photos, profiles, and user_apartments tables
    - Remove unused indexes

  2. Optimize RLS Policies
    - Update all RLS policies to use (SELECT auth.uid()) instead of auth.uid()
    - This prevents re-evaluation for each row and improves performance

  3. Fix Function Search Paths
    - Set explicit search_path for security definer functions

  4. Security
    - All changes maintain existing security while improving performance
*/

-- =====================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

-- Index for photos.uploaded_by foreign key
CREATE INDEX IF NOT EXISTS idx_photos_uploaded_by 
ON photos(uploaded_by) 
WHERE uploaded_by IS NOT NULL;

-- Index for profiles.apartment_id foreign key
CREATE INDEX IF NOT EXISTS idx_profiles_apartment_id 
ON profiles(apartment_id) 
WHERE apartment_id IS NOT NULL;

-- Index for user_apartments foreign keys
CREATE INDEX IF NOT EXISTS idx_user_apartments_user_id 
ON user_apartments(user_id);

CREATE INDEX IF NOT EXISTS idx_user_apartments_apartment_id 
ON user_apartments(apartment_id);

-- =====================================================
-- PART 2: REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_apartments_buyer_id;
DROP INDEX IF EXISTS idx_photos_building_id;
DROP INDEX IF EXISTS idx_photos_room_category_id;

-- =====================================================
-- PART 3: OPTIMIZE RLS POLICIES - BUILDINGS
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert buildings" ON buildings;
DROP POLICY IF EXISTS "Admins can update buildings" ON buildings;
DROP POLICY IF EXISTS "Admins can delete buildings" ON buildings;

CREATE POLICY "Admins can insert buildings"
  ON buildings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update buildings"
  ON buildings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete buildings"
  ON buildings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 4: OPTIMIZE RLS POLICIES - APARTMENTS
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert apartments" ON apartments;
DROP POLICY IF EXISTS "Admins can update apartments" ON apartments;
DROP POLICY IF EXISTS "Admins can delete apartments" ON apartments;

CREATE POLICY "Admins can insert apartments"
  ON apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update apartments"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete apartments"
  ON apartments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 5: OPTIMIZE RLS POLICIES - ROOM_CATEGORIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert room categories" ON room_categories;
DROP POLICY IF EXISTS "Admins can update room categories" ON room_categories;
DROP POLICY IF EXISTS "Admins can delete room categories" ON room_categories;

CREATE POLICY "Admins can insert room categories"
  ON room_categories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update room categories"
  ON room_categories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete room categories"
  ON room_categories FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 6: OPTIMIZE RLS POLICIES - PHOTOS
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert photos" ON photos;
DROP POLICY IF EXISTS "Admins can update photos" ON photos;
DROP POLICY IF EXISTS "Admins can delete photos" ON photos;

CREATE POLICY "Admins can insert photos"
  ON photos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update photos"
  ON photos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete photos"
  ON photos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 7: OPTIMIZE RLS POLICIES - USER_APARTMENTS
-- =====================================================

DROP POLICY IF EXISTS "Users can view own apartment assignments" ON user_apartments;
DROP POLICY IF EXISTS "Admins can view all assignments" ON user_apartments;
DROP POLICY IF EXISTS "Admins can insert assignments" ON user_apartments;
DROP POLICY IF EXISTS "Admins can delete assignments" ON user_apartments;

CREATE POLICY "Users can view own apartment assignments"
  ON user_apartments FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Admins can view all assignments"
  ON user_apartments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can insert assignments"
  ON user_apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete assignments"
  ON user_apartments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 8: OPTIMIZE RLS POLICIES - PROFILES
-- =====================================================

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 9: FIX FUNCTION SEARCH PATHS
-- =====================================================

-- Recreate handle_new_user with explicit search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), COALESCE(NEW.raw_user_meta_data->>'role', 'buyer'));
  RETURN NEW;
END;
$function$;

-- Recreate update_updated_at_column with explicit search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;
