/*
  # Allow Admins to Update Any Profile

  ## Problem
  
  Currently, the profiles table RLS policies only allow users to update their own profile:
  - "Users can update own profile" - checks auth.uid() = id
  
  This prevents admins from updating other users' roles and information.
  When admins try to update another user, the database silently blocks the update.

  ## Solution
  
  Add a policy that allows authenticated users with admin role to update any profile.
  
  ## Changes
  
  - ADD: "Admins can update any profile" policy for authenticated users with admin role

  ## Security
  
  - Only users with role = 'admin' can update other profiles
  - Regular users can still only update their own profile
  - This is safe because admins need this ability for user management
*/

-- Allow admins to update any profile
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM profiles AS p
        WHERE p.id = auth.uid()
        AND p.role = 'admin'
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM profiles AS p
        WHERE p.id = auth.uid()
        AND p.role = 'admin'
      )
    )
  );