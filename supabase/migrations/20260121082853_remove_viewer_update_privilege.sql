/*
  # Remove Viewer Privilege to Update Apartment Status

  1. Changes
    - Drop the "Viewers can update any apartment status" policy
    - This ensures only admins and buyers (for their own apartments) can update apartment status
    - Viewers can still SELECT (view) apartments but cannot UPDATE them
  
  2. Security
    - Admins retain full UPDATE permissions via "Admins can update apartments" policy
    - Buyers retain UPDATE permissions for their assigned apartments via "Buyers can update assigned apartments" policy
    - Viewers lose all UPDATE permissions on apartments table
*/

-- Drop the viewer update policy
DROP POLICY IF EXISTS "Viewers can update any apartment status" ON apartments;