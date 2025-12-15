/*
  # Add Status Column to Apartments

  1. Changes
    - Add `status` column to apartments table with default value 'available'
    - Add check constraint to ensure only valid status values
    - Update RLS policies to allow viewers to update apartment status

  2. Valid Status Values
    - 'available' - apartment is available for purchase
    - 'reserved' - apartment is reserved
    - 'sold' - apartment has been sold

  3. Security
    - Allow authenticated viewers to update apartment status
*/

-- Add status column with default value and constraint
ALTER TABLE apartments 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'available' 
CHECK (status IN ('available', 'reserved', 'sold'));

-- Create policy to allow viewers to update apartment status
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'apartments' 
    AND policyname = 'Viewers can update apartment status'
  ) THEN
    CREATE POLICY "Viewers can update apartment status"
      ON apartments
      FOR UPDATE
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;