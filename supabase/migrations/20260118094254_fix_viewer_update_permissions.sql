/*
  # Fix Viewer Update Permissions for Apartment Status

  1. Changes
    - Drop the restrictive "Assigned users can update apartment status" policy
    - Create separate policies for viewers and buyers
    - Viewers can update any apartment status (master viewer role)
    - Buyers can only update apartments they're assigned to
  
  2. Security
    - Viewers have full update access to all apartments (for status management)
    - Buyers remain restricted to only their assigned apartments
    - Admins retain full update access
*/

-- Drop the overly restrictive policy
DROP POLICY IF EXISTS "Assigned users can update apartment status" ON apartments;

-- Allow viewers to update any apartment status (master viewer dashboard)
CREATE POLICY "Viewers can update any apartment status"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'viewer'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'viewer'
    )
  );

-- Buyers can only update apartments they're assigned to
CREATE POLICY "Buyers can update assigned apartments"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'buyer'
    )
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
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'buyer'
    )
    AND (
      buyer_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = auth.uid()
      )
    )
  );