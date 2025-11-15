/*
  # Add Room Areas and Apartment Type

  1. Changes to apartments table
    - Add `apartment_type` column (Typ A or Typ B)
    - Add individual room area columns as numeric (decimal) values
    - Add has_kuche column (separate kitchen)
    - Add has_zimmer_2 column (second bedroom)
    
  2. Room Area Columns Added
    - wohnen_kuche_area (Living/Kitchen combined)
    - wohnen_essen_area (Living/Dining)
    - kuche_area (Kitchen separate)
    - zimmer_area (Bedroom 1)
    - zimmer_2_area (Bedroom 2)
    - flur_area (Hallway/Diele)
    - bad_area (Bathroom)
    - gaeste_wc_area (Guest WC)
    - ankleide_area (Walk-in closet)
    - abstellraum_area (Storage)
    - terrasse_area (Terrace)
    - garten_area (Garden)
    - loggia_area (Loggia)
    - dachterrasse_area (Roof terrace)
    - kellerabteil_area (Basement unit)
    
  3. All area columns use NUMERIC type to support decimal values with comma
*/

-- Add apartment type column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'apartments' AND column_name = 'apartment_type'
  ) THEN
    ALTER TABLE apartments ADD COLUMN apartment_type text;
  END IF;
END $$;

-- Add separate kitchen column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'apartments' AND column_name = 'has_kuche'
  ) THEN
    ALTER TABLE apartments ADD COLUMN has_kuche boolean DEFAULT false;
  END IF;
END $$;

-- Add second zimmer column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'apartments' AND column_name = 'has_zimmer_2'
  ) THEN
    ALTER TABLE apartments ADD COLUMN has_zimmer_2 boolean DEFAULT false;
  END IF;
END $$;

-- Add all room area columns
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'wohnen_kuche_area') THEN
    ALTER TABLE apartments ADD COLUMN wohnen_kuche_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'wohnen_essen_area') THEN
    ALTER TABLE apartments ADD COLUMN wohnen_essen_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'kuche_area') THEN
    ALTER TABLE apartments ADD COLUMN kuche_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'zimmer_area') THEN
    ALTER TABLE apartments ADD COLUMN zimmer_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'zimmer_2_area') THEN
    ALTER TABLE apartments ADD COLUMN zimmer_2_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'flur_area') THEN
    ALTER TABLE apartments ADD COLUMN flur_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'bad_area') THEN
    ALTER TABLE apartments ADD COLUMN bad_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'gaeste_wc_area') THEN
    ALTER TABLE apartments ADD COLUMN gaeste_wc_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'ankleide_area') THEN
    ALTER TABLE apartments ADD COLUMN ankleide_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'abstellraum_area') THEN
    ALTER TABLE apartments ADD COLUMN abstellraum_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'terrasse_area') THEN
    ALTER TABLE apartments ADD COLUMN terrasse_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'garten_area') THEN
    ALTER TABLE apartments ADD COLUMN garten_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'loggia_area') THEN
    ALTER TABLE apartments ADD COLUMN loggia_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'dachterrasse_area') THEN
    ALTER TABLE apartments ADD COLUMN dachterrasse_area numeric(10,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'apartments' AND column_name = 'kellerabteil_area') THEN
    ALTER TABLE apartments ADD COLUMN kellerabteil_area numeric(10,2);
  END IF;
END $$;