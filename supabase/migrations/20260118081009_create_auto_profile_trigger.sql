/*
  # Create Automatic Profile Creation Trigger

  This migration sets up automatic profile creation when a new user signs up through Supabase Auth.

  ## Changes
  
  1. Creates a trigger function that automatically creates a profile when a user signs up
  2. Extracts email from auth.users and creates corresponding profile
  3. Sets default role to 'buyer' (can be changed manually by admin)
  
  ## Security
  
  - Function runs with SECURITY DEFINER to have permission to insert into profiles
  - Only creates profile if one doesn't already exist
  - Uses proper error handling

  ## Notes
  
  This ensures every authenticated user has a corresponding profile in the profiles table.
*/

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    'buyer'
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN new;
END;
$$;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();