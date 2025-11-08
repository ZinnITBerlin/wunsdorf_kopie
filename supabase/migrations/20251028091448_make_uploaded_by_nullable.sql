/*
  # Make uploaded_by field nullable

  1. Changes
    - Alter photos table to make uploaded_by nullable
    - This allows uploads without authentication
    
  2. Security
    - Field can be null for public uploads
*/

-- Make uploaded_by nullable in photos table
ALTER TABLE photos 
ALTER COLUMN uploaded_by DROP NOT NULL;

-- Update the foreign key constraint to handle NULL values
-- The existing constraint already has ON DELETE CASCADE which is fine
