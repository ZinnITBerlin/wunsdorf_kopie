/*
  # Fix Infinite Recursion in Profiles RLS

  1. Problem
    - The admin policies on the profiles table cause infinite recursion
    - They query the profiles table to check if the user is an admin, which triggers the policy again
  
  2. Solution
    - Drop the problematic admin policies that cause infinite recursion
    - Keep simple policies that allow users to read their own profile
    - Keep the public access policies for anon users
    - Use app_metadata to store role information in the future if needed
  
  3. Changes
    - Drop "Admins can view all profiles"
    - Drop "Admins can update all profiles"
    - Drop "Admins can delete profiles"
    - Keep "Users can view own profile" for authenticated users
    - Keep "Users can update own profile" for authenticated users
*/

-- Drop the problematic admin policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON profiles;

-- Ensure the basic policies exist for users to manage their own profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
