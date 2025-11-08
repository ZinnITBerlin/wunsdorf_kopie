-- Example user setup script
-- You can use this SQL to create example users through the Supabase Dashboard

-- First, create users through Supabase Dashboard Authentication section:
-- 1. Admin user: volker@gg-projekte.de (password: admin123456)
-- 2. Buyer users with format: buyer1@example.com through buyer5@example.com (password: buyer123456)

-- After creating users in the Auth section, you'll need to get their UUIDs and update the profiles table

-- Example structure (replace the UUIDs with actual ones from auth.users):
-- UPDATE profiles SET role = 'admin' WHERE email = 'volker@gg-projekte.de';

-- Then assign buyers to apartments:
-- UPDATE apartments SET buyer_id = 'buyer-uuid-here' WHERE apartment_number = 'A1';
-- UPDATE apartments SET buyer_id = 'buyer-uuid-here' WHERE apartment_number = 'B3';
-- etc...
