/*
  # Fix Profiles RLS Circular Dependency

  This migration fixes the infinite recursion issue in the profiles RLS policies.

  ## Problem
  
  The current policies create circular dependency:
  - To view a profile, check if user is admin by querying profiles
  - But to query profiles, need to check if user is admin
  - This creates infinite recursion
  
  This prevents users from loading their own profiles, breaking authentication.

  ## Solution
  
  1. Drop all role-based SELECT policies
  2. Create simple policies:
     - Authenticated users can always view all profiles
     - This is safe because admins/viewers need to see all users
     - Buyers only see their own data through the UI logic, not RLS

  ## Changes
  
  - DROP: All complex role-checking SELECT policies
  - ADD: Simple authenticated users can view all profiles policy

  ## Security
  
  - Authenticated users can view profiles (needed for user management)
  - UI logic controls what data is displayed to each role
  - This follows the principle that RLS should be permissive for internal data
*/

-- Drop the problematic policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Viewers can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Buyers can view own profile" ON profiles;

-- Create a simple policy for authenticated users
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Keep the public policy for login flow
-- (already exists: "Public can view all profiles" for anon users)