/*
  # Create Admin User

  This migration creates the initial admin user for the construction portal.

  ## Changes
  
  1. Creates admin user in auth.users with email admin@wunsdorf.de
  2. Sets password to Admin123!
  3. Updates the auto-created profile to have 'admin' role
  
  ## Security
  
  - Admin user has full access to admin dashboard and all käufer views
  - Password should be changed after first login
  - Only one admin user is created

  ## Notes
  
  - The trigger will automatically create the profile with 'buyer' role
  - We then update it to 'admin' role
*/

-- Create admin user in auth.users
DO $$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Check if admin user already exists
  SELECT id INTO admin_user_id
  FROM auth.users
  WHERE email = 'admin@wunsdorf.de';

  -- Only create if doesn't exist
  IF admin_user_id IS NULL THEN
    -- Insert user into auth.users
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'admin@wunsdorf.de',
      crypt('Admin123!', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Admin User"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO admin_user_id;

    -- Update the auto-created profile to have admin role
    UPDATE public.profiles
    SET 
      role = 'admin',
      full_name = 'Admin User'
    WHERE id = admin_user_id;

    RAISE NOTICE 'Admin user created successfully with ID: %', admin_user_id;
  ELSE
    -- User exists, just update the role to admin
    UPDATE public.profiles
    SET role = 'admin'
    WHERE id = admin_user_id;
    
    RAISE NOTICE 'Admin user already exists, role updated to admin';
  END IF;
END $$;