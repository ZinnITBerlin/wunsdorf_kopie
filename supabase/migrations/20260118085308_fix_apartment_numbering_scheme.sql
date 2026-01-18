/*
  # Fix Apartment Numbering Scheme

  This migration renumbers all apartments to match the building numbering convention.

  ## Current State
  - Haus 11: Apartments 1-10 (WRONG)
  - Haus 12: Apartments 11-20
  - Haus 13: Apartments 21-30
  - Haus 14: Apartments 31-40
  - Haus 15: Apartments 41-50

  ## Target State
  - Haus 11: Apartments 11-20 (add 10)
  - Haus 12: Apartments 21-30 (add 10)
  - Haus 13: Apartments 31-40 (add 10)
  - Haus 14: Apartments 41-50 (add 10)
  - Haus 15: Apartments 51-60 (add 10)

  ## Changes
  
  1. Updates apartment_number for all apartments by adding 10
  2. This shifts the entire numbering scheme by 10
  3. Haus 11 will now have apartments 11-20 instead of 1-10

  ## Notes
  
  - User assignments remain intact (linked by apartment_id, not number)
  - Photo assignments remain intact (linked by apartment_id)
  - This is a safe operation as it only changes display numbers
*/

-- Update all apartment numbers by adding 10
UPDATE apartments
SET apartment_number = (apartment_number::integer + 10)::text
WHERE apartment_number::integer BETWEEN 1 AND 50;

-- Verify the update
DO $$
DECLARE
  apt_count integer;
BEGIN
  SELECT COUNT(*) INTO apt_count
  FROM apartments
  WHERE apartment_number::integer BETWEEN 11 AND 60;
  
  IF apt_count = 50 THEN
    RAISE NOTICE 'Successfully renumbered % apartments to range 11-60', apt_count;
  ELSE
    RAISE WARNING 'Expected 50 apartments in range 11-60, found %', apt_count;
  END IF;
END $$;