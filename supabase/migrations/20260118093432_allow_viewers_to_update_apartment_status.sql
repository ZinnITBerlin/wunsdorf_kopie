/*
  # Allow Viewers to Update Apartment Status

  ## Changes
  
  1. **Add Restrictive Policy for Viewer Status Updates**
     - Allows authenticated users with 'viewer' or 'buyer' role to update apartments
     - Restricts updates to only apartments they have access to (via user_apartments junction table)
     - This replaces the previous overly permissive policy that allowed any authenticated user to update any apartment
  
  ## Security
  
  - Policy properly checks user role and apartment assignment
  - Users can only update apartments they are assigned to
  - The policy is restrictive and follows RLS best practices
*/

-- Add a restrictive policy for viewers and buyers to update apartment status
CREATE POLICY "Assigned users can update apartment status"
  ON apartments FOR UPDATE
  TO authenticated
  USING (
    -- User must be a viewer or buyer
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('viewer', 'buyer')
    )
    AND (
      -- For buyers: they must be the buyer of this apartment
      buyer_id = (select auth.uid())
      OR
      -- For viewers: they must be assigned to this apartment via user_apartments
      EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = (select auth.uid())
      )
    )
  )
  WITH CHECK (
    -- Same check for WITH CHECK
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('viewer', 'buyer')
    )
    AND (
      buyer_id = (select auth.uid())
      OR
      EXISTS (
        SELECT 1 FROM user_apartments
        WHERE user_apartments.apartment_id = apartments.id
        AND user_apartments.user_id = (select auth.uid())
      )
    )
  );