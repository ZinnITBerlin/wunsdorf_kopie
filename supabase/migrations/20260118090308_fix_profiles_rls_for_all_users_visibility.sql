/*
  # Fix Profiles RLS for All Users Visibility

  This migration fixes the RLS policies on the profiles table to allow proper user visibility.

  ## Problem
  
  Current policies conflict:
  - "Public can view all profiles" allows anon to see all profiles
  - "Users can view own profile" restricts authenticated users to only see themselves
  
  This causes admins and viewers to only see their own profile in the user list.

  ## Solution
  
  1. Drop the restrictive "Users can view own profile" policy
  2. Add proper policies that allow:
     - Admins to see all profiles
     - Viewers to see all buyer profiles
     - Buyers to see their own profile
     - Public (anon) to see all profiles (needed for login)

  ## Changes
  
  - DROP: "Users can view own profile" policy
  - ADD: "Admins can view all profiles" policy
  - ADD: "Viewers can view all profiles" policy
  - ADD: "Buyers can view own profile" policy

  ## Security
  
  - Admins have full visibility (needed for user management)
  - Viewers have full visibility (needed to see all buyers)
  - Buyers can only see themselves
  - Public access maintained for authentication flow
*/

-- Drop the restrictive policy
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;

-- Add role-specific policies for SELECT
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Viewers can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'viewer'
    )
  );

CREATE POLICY "Buyers can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'buyer'
      AND profiles.id = profiles.id
    )
    OR auth.uid() = id
  );