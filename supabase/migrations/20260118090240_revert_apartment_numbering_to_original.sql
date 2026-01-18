/*
  # Revert Apartment Numbering to Original Scheme

  This migration reverts apartment numbers back to the original numbering where WE-Nr starts from 1.

  ## Target State (Correct)
  - Haus 11: Apartments 1-10 (WE-Nr: 1-10)
  - Haus 12: Apartments 11-20 (WE-Nr: 11-20)
  - Haus 13: Apartments 21-30 (WE-Nr: 21-30)
  - Haus 14: Apartments 31-40 (WE-Nr: 31-40)
  - Haus 15: Apartments 41-50 (WE-Nr: 41-50)

  ## Changes
  
  1. Updates apartment_number for all apartments by subtracting 10
  2. This restores the original numbering scheme where WE-Nr starts from 1
  3. Haus 11 will have apartments 1-10 as intended

  ## Notes
  
  - User assignments remain intact (linked by apartment_id, not number)
  - Photo assignments remain intact (linked by apartment_id)
  - This is a safe operation as it only changes display numbers
*/

-- Update all apartment numbers by subtracting 10
UPDATE apartments
SET apartment_number = (apartment_number::integer - 10)::text
WHERE apartment_number::integer BETWEEN 11 AND 60;

-- Verify the update
DO $$
DECLARE
  apt_count integer;
BEGIN
  SELECT COUNT(*) INTO apt_count
  FROM apartments
  WHERE apartment_number::integer BETWEEN 1 AND 50;
  
  IF apt_count = 50 THEN
    RAISE NOTICE 'Successfully reverted numbering for % apartments to range 1-50', apt_count;
  ELSE
    RAISE WARNING 'Expected 50 apartments in range 1-50, found %', apt_count;
  END IF;
END $$;