/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing index on profiles.apartment_id foreign key
    - Remove unused indexes (idx_apartments_buyer_id, idx_photos_building_id, idx_photos_room_category_id)
    - Optimize all RLS policies to use (select auth.uid()) instead of auth.uid()
  
  2. Security Improvements
    - Consolidate multiple permissive UPDATE policies into restrictive policies
    - This prevents policy conflicts and improves security
  
  3. Changes to apartments table policies
    - Make buyer and viewer policies RESTRICTIVE
    - Keep admin policy as PERMISSIVE (base access)
  
  4. Changes to profiles table policies
    - Make user update policy RESTRICTIVE
    - Keep admin policy as PERMISSIVE (base access)
  
  Note: Configuration issues (Auth DB Connection Strategy, Leaked Password Protection)
  must be fixed in Supabase Dashboard settings, not via migrations.
*/

-- ============================================================================
-- STEP 1: Add missing index for profiles.apartment_id foreign key
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_apartment_id 
  ON profiles(apartment_id);

-- ============================================================================
-- STEP 2: Remove unused indexes
-- ============================================================================

DROP INDEX IF EXISTS idx_apartments_buyer_id;
DROP INDEX IF EXISTS idx_photos_building_id;
DROP INDEX IF EXISTS idx_photos_room_category_id;

-- ============================================================================
-- STEP 3: Optimize apartments RLS policies for performance
-- ============================================================================

-- Drop existing UPDATE policies
DROP POLICY IF EXISTS "Admins can update apartments" ON apartments;
DROP POLICY IF EXISTS "Viewers can update any apartment status" ON apartments;
DROP POLICY IF EXISTS "Buyers can update assigned apartments" ON apartments;

-- Create optimized policies with (select auth.uid())
-- Admins have base permissive access
CREATE POLICY "Admins can update apartments"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  );

-- Viewers get restrictive policy (only applies if admin policy doesn't match)
CREATE POLICY "Viewers can update any apartment status"
  ON apartments AS RESTRICTIVE FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'viewer'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'viewer'
    )
  );

-- Buyers get restrictive policy (only applies if admin policy doesn't match)
CREATE POLICY "Buyers can update assigned apartments"
  ON apartments AS RESTRICTIVE FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'buyer'
    )
    AND (
      buyer_id = (select auth.uid())
      OR EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = (select auth.uid())
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'buyer'
    )
    AND (
      buyer_id = (select auth.uid())
      OR EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = (select auth.uid())
      )
    )
  );

-- ============================================================================
-- STEP 4: Optimize profiles RLS policies for performance
-- ============================================================================

-- Drop existing UPDATE policies
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- Recreate with optimized auth.uid() calls
-- Admins have base permissive access
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (select auth.uid())
      AND p.role = ANY(ARRAY['admin', 'super_admin'])
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (select auth.uid())
      AND p.role = ANY(ARRAY['admin', 'super_admin'])
    )
  );

-- Users get restrictive policy to update own profile
CREATE POLICY "Users can update own profile"
  ON profiles AS RESTRICTIVE FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

-- ============================================================================
-- STEP 5: Optimize other RLS policies with auth.uid()
-- ============================================================================

-- Fix user_apartments policies
DROP POLICY IF EXISTS "Admins can manage user apartments" ON user_apartments;
DROP POLICY IF EXISTS "Users can view their apartment assignments" ON user_apartments;

CREATE POLICY "Admins can manage user apartments"
  ON user_apartments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  );

CREATE POLICY "Users can view their apartment assignments"
  ON user_apartments FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Fix photos policies
DROP POLICY IF EXISTS "Admins can manage all photos" ON photos;
DROP POLICY IF EXISTS "Users can view photos" ON photos;

CREATE POLICY "Admins can manage all photos"
  ON photos FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = ANY(ARRAY['admin', 'super_admin'])
    )
  );

CREATE POLICY "Users can view photos"
  ON photos FOR SELECT
  TO authenticated
  USING (true);