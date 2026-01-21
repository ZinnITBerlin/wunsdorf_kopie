/*
  # Fix Restrictive Policies Blocking Admin Updates

  ## Problem
  RESTRICTIVE policies are blocking admin updates even when PERMISSIVE policies allow them.
  In PostgreSQL RLS, ALL RESTRICTIVE policies must pass for an operation to succeed.

  ## Changes
  1. Change "Buyers can update assigned apartments" from RESTRICTIVE to PERMISSIVE
     - This policy is meant to grant access to buyers, not restrict admin access
  
  2. Change "Users can update own profile" from RESTRICTIVE to PERMISSIVE
     - This policy is meant to grant access to users for their own profile, not restrict admin access

  ## Security Note
  These changes maintain security:
  - Buyers can still only update their assigned apartments (their PERMISSIVE policy)
  - Users can still update their own profiles (their PERMISSIVE policy)
  - Admins can now successfully use their PERMISSIVE policies without RESTRICTIVE blocks
*/

-- Drop the RESTRICTIVE policy for apartment updates
DROP POLICY IF EXISTS "Buyers can update assigned apartments" ON apartments;

-- Recreate as PERMISSIVE (grants access to buyers, doesn't restrict admins)
CREATE POLICY "Buyers can update assigned apartments"
  ON apartments
  FOR UPDATE
  TO authenticated
  USING (
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'buyer'
    ))
    AND (
      buyer_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'buyer'
    ))
    AND (
      buyer_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = auth.uid()
      )
    )
  );

-- Drop the RESTRICTIVE policy for profile updates
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Recreate as PERMISSIVE (grants access to users for their own profile, doesn't restrict admins)
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());