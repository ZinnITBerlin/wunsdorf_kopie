/*
  # Update All 50 Apartments with Complete Information
  
  1. Updates
    - Updates all 50 apartments (1-50) with correct data from spreadsheet
    - Sets all apartment details including:
      - Wohnung Nr., Haus, Etage, Anzahl Zimmer, Wohnfläche
      - All room flags (Küche, Zimmer, Bad, etc.)
      - Building associations
  
  2. Data Organization
    - Apartments 1-10: Building A (Haus 11)
    - Apartments 11-20: Building B (Haus 12)
    - Apartments 21-30: Building C (Haus 13)
    - Apartments 31-40: Building D (Haus 14)
    - Apartments 41-50: Building E (Haus 15)
*/

-- Get building IDs
DO $$
DECLARE
  building_a_id uuid;
  building_b_id uuid;
  building_c_id uuid;
  building_d_id uuid;
  building_e_id uuid;
BEGIN
  -- Get building IDs
  SELECT id INTO building_a_id FROM buildings WHERE name = 'Building A (Haus 11)';
  SELECT id INTO building_b_id FROM buildings WHERE name = 'Building B (Haus 12)';
  SELECT id INTO building_c_id FROM buildings WHERE name = 'Building C (Haus 13)';
  SELECT id INTO building_d_id FROM buildings WHERE name = 'Building D (Haus 14)';
  SELECT id INTO building_e_id FROM buildings WHERE name = 'Building E (Haus 15)';

  -- Delete existing apartments to start fresh
  DELETE FROM apartments;

  -- Building A (Haus 11) - Apartments 1-10
  INSERT INTO apartments (building_id, apartment_number, haus, etage, anzahl_zimmer, wohnflache, floor, has_second_bedroom, has_wohnen_kuche, has_wohnen_essen, has_zimmer, has_flur, has_bad, has_gaeste_wc, has_ankleide, has_abstellraum, has_terrasse, has_garten, has_loggia, has_dachterrasse, has_kellerabteil) VALUES
  (building_a_id, '1', 11, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, true),
  (building_a_id, '2', 11, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_a_id, '3', 11, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_a_id, '4', 11, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_a_id, '5', 11, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_a_id, '6', 11, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_a_id, '7', 11, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_a_id, '8', 11, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_a_id, '9', 11, 'DG', 3, '121.00', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true),
  (building_a_id, '10', 11, 'DG', 3, '121.01', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true);

  -- Building B (Haus 12) - Apartments 11-20
  INSERT INTO apartments (building_id, apartment_number, haus, etage, anzahl_zimmer, wohnflache, floor, has_second_bedroom, has_wohnen_kuche, has_wohnen_essen, has_zimmer, has_flur, has_bad, has_gaeste_wc, has_ankleide, has_abstellraum, has_terrasse, has_garten, has_loggia, has_dachterrasse, has_kellerabteil) VALUES
  (building_b_id, '11', 12, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, true),
  (building_b_id, '12', 12, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_b_id, '13', 12, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_b_id, '14', 12, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_b_id, '15', 12, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_b_id, '16', 12, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_b_id, '17', 12, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_b_id, '18', 12, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_b_id, '19', 12, 'DG', 3, '121.00', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true),
  (building_b_id, '20', 12, 'DG', 3, '121.01', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true);

  -- Building C (Haus 13) - Apartments 21-30
  INSERT INTO apartments (building_id, apartment_number, haus, etage, anzahl_zimmer, wohnflache, floor, has_second_bedroom, has_wohnen_kuche, has_wohnen_essen, has_zimmer, has_flur, has_bad, has_gaeste_wc, has_ankleide, has_abstellraum, has_terrasse, has_garten, has_loggia, has_dachterrasse, has_kellerabteil) VALUES
  (building_c_id, '21', 13, 'EG', 2, '80.13', 0, false, true, false, true, false, true, false, false, true, true, true, false, false, false),
  (building_c_id, '22', 13, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_c_id, '23', 13, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_c_id, '24', 13, 'EG', 2, '80.13', 0, false, true, false, true, false, true, false, false, true, true, true, false, false, false),
  (building_c_id, '25', 13, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_c_id, '26', 13, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_c_id, '27', 13, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_c_id, '28', 13, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_c_id, '29', 13, 'DG', 3, '121.00', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true),
  (building_c_id, '30', 13, 'DG', 3, '121.01', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true);

  -- Building D (Haus 14) - Apartments 31-40
  INSERT INTO apartments (building_id, apartment_number, haus, etage, anzahl_zimmer, wohnflache, floor, has_second_bedroom, has_wohnen_kuche, has_wohnen_essen, has_zimmer, has_flur, has_bad, has_gaeste_wc, has_ankleide, has_abstellraum, has_terrasse, has_garten, has_loggia, has_dachterrasse, has_kellerabteil) VALUES
  (building_d_id, '31', 14, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_d_id, '32', 14, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_d_id, '33', 14, 'EG', 2, '80.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_d_id, '34', 14, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_d_id, '35', 14, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_d_id, '36', 14, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_d_id, '37', 14, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_d_id, '38', 14, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_d_id, '39', 14, 'DG', 3, '121.00', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true),
  (building_d_id, '40', 14, 'DG', 3, '121.01', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true);

  -- Building E (Haus 15) - Apartments 41-50
  INSERT INTO apartments (building_id, apartment_number, haus, etage, anzahl_zimmer, wohnflache, floor, has_second_bedroom, has_wohnen_kuche, has_wohnen_essen, has_zimmer, has_flur, has_bad, has_gaeste_wc, has_ankleide, has_abstellraum, has_terrasse, has_garten, has_loggia, has_dachterrasse, has_kellerabteil) VALUES
  (building_e_id, '41', 15, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_e_id, '42', 15, 'EG', 2, '60.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_e_id, '43', 15, 'EG', 2, '60.23', 0, false, true, false, true, true, true, false, true, false, true, true, false, false, false),
  (building_e_id, '44', 15, 'EG', 2, '69.48', 0, false, true, false, true, true, true, false, false, true, true, true, false, false, false),
  (building_e_id, '45', 15, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_e_id, '46', 15, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_e_id, '47', 15, 'OG', 2, '59.98', 1, false, true, false, true, true, true, false, true, false, false, false, true, false, true),
  (building_e_id, '48', 15, 'OG', 3, '79.96', 1, true, true, false, true, false, true, false, false, true, false, false, true, false, true),
  (building_e_id, '49', 15, 'DG', 3, '121.00', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true),
  (building_e_id, '50', 15, 'DG', 3, '121.01', 2, true, false, true, true, true, true, true, true, true, false, false, false, true, true);

END $$;
