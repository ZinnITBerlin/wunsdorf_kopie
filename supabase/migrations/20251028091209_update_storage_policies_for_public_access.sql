/*
  # Update Storage Policies for Public Access

  1. Changes
    - Drop existing restrictive storage policies
    - Create new policies that allow public (anon) access to upload files
    
  2. Security
    - Public users can upload files to construction-photos bucket
    - Public users can view/read all files
    - Public users can update/delete files (for demo purposes)
*/

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Admins can upload photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload photos" ON storage.objects;
DROP POLICY IF EXISTS "Public can view photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload photos" ON storage.objects;

-- Allow anyone to upload files to construction-photos bucket
CREATE POLICY "Anyone can upload construction photos"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'construction-photos');

-- Allow anyone to view files in construction-photos bucket
CREATE POLICY "Anyone can view construction photos"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'construction-photos');

-- Allow anyone to update files in construction-photos bucket
CREATE POLICY "Anyone can update construction photos"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'construction-photos')
  WITH CHECK (bucket_id = 'construction-photos');

-- Allow anyone to delete files in construction-photos bucket
CREATE POLICY "Anyone can delete construction photos"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'construction-photos');
