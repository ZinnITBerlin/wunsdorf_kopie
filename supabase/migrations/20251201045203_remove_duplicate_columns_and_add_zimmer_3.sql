/*
  # Remove duplicate columns and add has_zimmer_3

  1. Changes
    - Remove apartment_type column (duplicate)
    - Remove all *_area columns (duplicates of has_* boolean columns)
    - Add has_zimmer_3 column for a third room option

  2. Security
    - No changes to RLS policies needed
*/

-- Remove duplicate columns
ALTER TABLE apartments DROP COLUMN IF EXISTS apartment_type;
ALTER TABLE apartments DROP COLUMN IF EXISTS wohnen_kuche_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS wohnen_essen_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS kuche_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS zimmer_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS zimmer_2_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS flur_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS bad_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS gaeste_wc_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS ankleide_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS abstellraum_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS terrasse_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS garten_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS loggia_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS dachterrasse_area;
ALTER TABLE apartments DROP COLUMN IF EXISTS kellerabteil_area;

-- Add has_zimmer_3 column
ALTER TABLE apartments ADD COLUMN IF NOT EXISTS has_zimmer_3 boolean DEFAULT false;
