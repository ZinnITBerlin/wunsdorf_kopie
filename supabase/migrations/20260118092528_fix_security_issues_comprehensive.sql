/*
  # Comprehensive Security and Performance Fixes

  ## Performance Improvements
  
  1. **Add Missing Indexes on Foreign Keys**
     - apartments.buyer_id
     - photos.building_id
     - photos.room_category_id
  
  2. **Remove Unused Index**
     - idx_profiles_apartment_id (not being used)
  
  3. **Optimize RLS Policies**
     - Replace auth.uid() with (select auth.uid()) to prevent re-evaluation per row

  ## Security Fixes
  
  1. **Remove Overly Permissive Policies**
     - Remove all policies that allow unrestricted access (always true conditions)
     - Replace with properly restrictive policies
  
  2. **Fix Policy Conflicts**
     - Consolidate multiple permissive policies where appropriate
  
  ## Changes Summary
  
  ### Performance: Add Foreign Key Indexes
  - apartments.buyer_id → idx_apartments_buyer_id
  - photos.building_id → idx_photos_building_id
  - photos.room_category_id → idx_photos_room_category_id
  
  ### Performance: Remove Unused Index
  - Drop idx_profiles_apartment_id
  
  ### Security: Fix Profiles Table Policies
  - Drop overly permissive anon policies
  - Keep only authenticated user policies with proper restrictions
  - Optimize existing policies with (select auth.uid())
  
  ### Security: Fix Photos Table Policies
  - Drop unrestricted anon policies
  - Keep admin-only policies
  
  ### Security: Fix User_Apartments Table Policies
  - Drop unrestricted policies
  - Add proper admin-only policies
  
  ### Security: Fix Apartments Table Policies
  - Drop "Viewers can update apartment status" (too permissive)
  - Keep admin-only update policy
*/

-- =====================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_apartments_buyer_id ON apartments(buyer_id);
CREATE INDEX IF NOT EXISTS idx_photos_building_id ON photos(building_id);
CREATE INDEX IF NOT EXISTS idx_photos_room_category_id ON photos(room_category_id);

-- =====================================================
-- PART 2: REMOVE UNUSED INDEX
-- =====================================================

DROP INDEX IF EXISTS idx_profiles_apartment_id;

-- =====================================================
-- PART 3: FIX PROFILES TABLE POLICIES
-- =====================================================

-- Drop all overly permissive policies
DROP POLICY IF EXISTS "Anyone can insert profiles" ON profiles;
DROP POLICY IF EXISTS "Public can delete profiles" ON profiles;
DROP POLICY IF EXISTS "Public can update profiles" ON profiles;

-- Drop existing policies to recreate with optimizations
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- Recreate optimized policies
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- Add proper admin-only delete policy
CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- PART 4: FIX PHOTOS TABLE POLICIES
-- =====================================================

-- Drop all overly permissive anon policies
DROP POLICY IF EXISTS "Anyone can insert photos" ON photos;
DROP POLICY IF EXISTS "Anyone can update photos" ON photos;
DROP POLICY IF EXISTS "Anyone can delete photos" ON photos;

-- Drop existing admin policies to recreate with optimizations
DROP POLICY IF EXISTS "Admins can insert photos" ON photos;
DROP POLICY IF EXISTS "Admins can update photos" ON photos;
DROP POLICY IF EXISTS "Admins can delete photos" ON photos;

-- Add proper admin-only policies for photos with optimized auth checks
CREATE POLICY "Admins can insert photos"
  ON photos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update photos"
  ON photos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete photos"
  ON photos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- PART 5: FIX USER_APARTMENTS TABLE POLICIES
-- =====================================================

-- Drop all overly permissive policies
DROP POLICY IF EXISTS "Anonymous users can insert assignments" ON user_apartments;
DROP POLICY IF EXISTS "Anonymous users can delete assignments" ON user_apartments;
DROP POLICY IF EXISTS "Authenticated users can insert assignments" ON user_apartments;
DROP POLICY IF EXISTS "Authenticated users can delete assignments" ON user_apartments;

-- Add proper admin-only policies
CREATE POLICY "Admins can insert user apartment assignments"
  ON user_apartments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete user apartment assignments"
  ON user_apartments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- PART 6: FIX APARTMENTS TABLE POLICIES
-- =====================================================

-- Drop the overly permissive viewer policy
DROP POLICY IF EXISTS "Viewers can update apartment status" ON apartments;

-- The "Admins can update apartments" policy should remain as the only update policy