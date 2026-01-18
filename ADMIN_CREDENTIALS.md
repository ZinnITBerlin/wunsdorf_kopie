# Construction Portal - Admin Credentials & System Overview

## System Status

The construction portal is now fully functional with three user role types:

- **Admin** - Full access to manage users, upload photos, and view all apartments
- **Viewer** - Read-only access to all 50 apartments
- **Buyer** - Can only see apartments assigned to them by admin

---

## Admin Login Credentials

**Email:** admin@wunsdorf.com
**Password:** Admin2024!

---

## How the System Works

### For Admins

When you log in as admin, you'll see the **Admin Dashboard** with three tabs:

1. **Upload Photos Tab**
   - Upload construction progress photos for any of the 50 apartments
   - Select building, apartment, and room category
   - Add optional captions

2. **Manage Photos Tab**
   - View all uploaded photos
   - Delete photos if needed
   - See which apartment each photo belongs to

3. **Users Tab** (User Management)
   - Create new buyer accounts
   - Create viewer accounts (read-only access to all apartments)
   - Create additional admin accounts
   - Assign apartments to buyers (can assign multiple apartments)
   - Edit user roles
   - Manage apartment assignments
   - Delete users

**Important:** Admins can view all 50 apartments and their construction progress. The MasterViewerDashboard shows all apartments in a grid view, and admins can click on any building or apartment to see details and photos.

### For Viewers

- View all 50 apartments in a comprehensive grid
- See construction progress for all apartments
- Cannot upload, edit, or delete anything
- Cannot manage users

### For Buyers

- See only apartments assigned to them by the admin
- View construction progress photos for their specific apartments
- Navigate through their buildings and apartments
- If no apartments are assigned, they see a clear message explaining they need admin to assign apartments

---

## Creating New Users

### Creating a Buyer

1. Log in as admin
2. Click on the **Users** tab in the Admin Dashboard
3. Click **Add User** button
4. Fill in the form:
   - **Full Name**: Buyer's name
   - **Email**: Their email address
   - **Password**: Create a password (min 6 characters) and share it with them
   - **Role**: Select "Buyer"
   - **Assign Apartments**: Click on one or more apartment cards to assign them
5. Click **Create User**

The buyer can then log in with their email and password and will only see their assigned apartments.

### Creating a Viewer

1. Follow the same steps as creating a buyer
2. Select "Viewer" as the role
3. No apartment assignment needed (viewers see all apartments)

### Creating Additional Admins

1. Follow the same steps as creating a buyer
2. Select "Admin" as the role
3. No apartment assignment needed (admins have full access)

---

## Managing Existing Users

### Editing User Roles

1. Go to the **Users** tab
2. Find the user in the table
3. Click the **Edit** icon (pencil)
4. Change the role in the dropdown
5. Click **Save** (checkmark icon)

### Managing Apartment Assignments

1. Go to the **Users** tab
2. Find the buyer in the table
3. Click the **Home** icon to manage their apartments
4. A grid of all 50 apartments will appear
5. Click on apartments to select/deselect them
6. Click **Save** (checkmark icon) to apply changes

### Deleting Users

1. Go to the **Users** tab
2. Find the user in the table
3. Click the **Delete** icon (trash)
4. Confirm the deletion

**Note:** Deleting a user removes them from the system and their apartment assignments.

---

## Current Users in the System

As of now, the system has:

1. **Admin:** admin@wunsdorf.com (full access)
2. **Buyer:** mahriovezmyradova27@gmail.com (no apartments assigned yet)

You can assign apartments to the existing buyer or create new users as needed.

---

## Database Structure

The portal uses Supabase (PostgreSQL) with the following key tables:

- **profiles** - User accounts with roles (admin, viewer, buyer)
- **buildings** - 5 buildings (A, B, C, D, E)
- **apartments** - 50 apartments across all buildings
- **user_apartments** - Junction table linking buyers to their apartments
- **room_categories** - Room types (Living Room, Kitchen, Bathroom, etc.)
- **photos** - Construction progress photos

---

## Technical Notes

- Authentication uses Supabase Auth with email/password
- Row Level Security (RLS) policies ensure users only see their data
- Buyers can be assigned multiple apartments
- The system supports English and German languages (toggle in header)
- All 50 apartments are pre-populated with building details, floor info, and areas

---

## Troubleshooting

**If a buyer can't see their apartments:**
1. Check if apartments are assigned in the Users tab
2. Make sure the user has the "Buyer" role
3. Try logging out and back in

**If photos aren't showing:**
1. Verify the photo was uploaded successfully
2. Check the correct apartment was selected during upload
3. Ensure the room category was selected

**If you need to reset a user's password:**
Currently, there's no password reset in the UI. You would need to:
1. Delete the user
2. Create them again with a new password
3. Or implement a password reset feature

---

## Next Steps

1. Log in as admin using the credentials above
2. Assign apartments to the existing buyer (mahriovezmyradova27@gmail.com)
3. Or create new buyer accounts and assign apartments to them
4. Upload construction progress photos for apartments
5. Test the system by logging in as a buyer to verify they only see their apartments

The system is production-ready and all features are fully functional.
