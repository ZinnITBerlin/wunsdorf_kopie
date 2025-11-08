# Construction Portal Setup Guide

## Current Status

Your database has been populated with:
- ✅ 5 Buildings (A through E)
- ✅ 50 Apartments (10 per building, floors 0-4)
- ✅ 6 Room categories (Corridor, Bathroom, Living room/Kitchen, Bedroom 1, Bedroom 2, Balcony/Terrace)

## Next Steps: Create Users

### 1. Create Admin Account (Volker)

Go to your Supabase Dashboard:
1. Navigate to Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter:
   - **Email**: `mahriovezmyradova27@gmail.com`
   - **Password**: `CinqueTerre` (or your choice)
   - Enable "Auto Confirm User"
4. Click "Create user"
5. After creation, run this SQL in the SQL Editor:

```sql
UPDATE profiles
SET role = 'admin', full_name = 'Mahri Ovezmyradova'
WHERE email = 'mahriovezmyradova27@gmail.com';
```

### 2. Create Buyer Accounts

For each buyer, repeat this process:

1. Click "Add user" in Authentication section
2. Enter buyer details:
   - **Email**: `buyer1@example.com` (or actual buyer email)
   - **Password**: Choose a secure password
   - Enable "Auto Confirm User"
3. Click "Create user"

Create as many buyer accounts as needed.

### 3. Assign Buyers to Apartments

After creating buyer accounts, assign them to their apartments:

1. Go to SQL Editor
2. Run this query to see all apartments:

```sql
SELECT id, building_id, apartment_number, floor, has_second_bedroom
FROM apartments
ORDER BY apartment_number;
```

3. Get buyer user IDs:

```sql
SELECT id, email, full_name FROM profiles WHERE role = 'buyer';
```

4. Assign buyers to apartments:

```sql
-- Example: Assign buyer to apartment A1
UPDATE apartments
SET buyer_id = 'buyer-uuid-from-step-3'
WHERE apartment_number = 'A1';

-- Repeat for each buyer-apartment pair
```

## Using the Portal

### Admin Access (Volker)
1. Login with `volker@gg-projekte.de`
2. You'll see the Admin Dashboard with three tabs:
   - **Upload Photos**: Upload construction photos by building or apartment/room
   - **Manage Photos**: View and delete existing photos
   - **Users**: View all registered users

### Uploading Photos
1. Select upload type (Building or Apartment)
2. Choose the building
3. For apartment uploads: select the apartment and room
4. Add an optional caption
5. Select one or multiple photos
6. Click "Upload Photos"

### Buyer Access
1. Buyers login with their assigned email/password
2. They see their dashboard showing:
   - Their building overview (click to see building progress photos)
   - Their specific apartment (click to see room-by-room photos)
3. Photos are organized by room category
4. Click any photo to view full-size with caption and upload date

## Example Data Structure

- **Buildings**: A, B, C, D, E
- **Apartments per building**: 10 (numbered 1-10)
- **Floors**: 0-4 (2 apartments per floor)
- **Bedroom layouts**: Alternating 1-bedroom and 2-bedroom units
- **Room categories**: 6 predefined categories

## Security Features

- ✅ Buyers can only see their own apartment and building
- ✅ Only admins can upload and manage photos
- ✅ All data is protected with Row Level Security (RLS)
- ✅ Secure authentication via Supabase Auth
- ✅ Photos stored in Supabase Storage with proper access control

## Test Credentials

Once you create users, use these for testing:

**Admin Account:**
- Email: volker@gg-projekte.de
- Password: (set during creation)

**Buyer Accounts:**
- Email: (set during creation)
- Password: (set during creation)

## Need Help?

If you encounter any issues:
1. Check the Supabase Dashboard logs
2. Verify users are created in Authentication section
3. Confirm RLS policies are enabled on all tables
4. Check that buyer_id assignments are correct in apartments table
