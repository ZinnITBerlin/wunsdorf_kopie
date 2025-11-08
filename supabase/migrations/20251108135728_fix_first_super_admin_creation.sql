/*
  # Fix First Super Admin Creation
  
  1. Changes
    - Update INSERT policy on profiles to allow first user creation
    - Allow profile creation when no super_admins exist yet (bootstrap case)
    - Maintain security for subsequent user creations
  
  2. Security
    - First user can be created as super_admin (bootstrap)
    - After first super_admin exists, only super_admins can create new profiles
    - Maintains existing security for all other operations
*/

-- Drop the existing insert policy
DROP POLICY IF EXISTS "Super admins can insert profiles" ON profiles;

-- Create new insert policy that allows:
-- 1. First user creation (when no super_admins exist)
-- 2. Super admins creating new profiles
CREATE POLICY "Allow profile creation"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if no super_admins exist yet (first user bootstrap)
    NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'super_admin')
    OR
    -- Allow if current user is a super_admin
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'super_admin'
    )
  );
