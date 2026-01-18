/*
  # Fix Admin Update Policy - Remove auth.users Reference

  ## Problem
  
  The previous migration referenced auth.users table which is not accessible in RLS policies.
  This causes "permission denied for table users" error.

  ## Solution
  
  Drop the problematic policy and create a new one that only checks the profiles table.
  
  ## Changes
  
  - DROP: "Admins can update any profile" policy (the one with auth.users reference)
  - ADD: New "Admins can update any profile" policy that only checks profiles table

  ## Security
  
  - Only authenticated users with admin role can update any profile
  - Regular users can still only update their own profile via existing policy
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- Create correct policy that only checks profiles table
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );