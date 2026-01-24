-- Setup Supabase Storage bucket for worker face images
-- Run this in Supabase SQL Editor

-- Create storage bucket for worker face images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'worker-faces',
  'worker-faces',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Allow public read access to face images
CREATE POLICY "Public read access for worker faces"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'worker-faces');

-- Allow authenticated users to upload face images
CREATE POLICY "Authenticated users can upload face images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'worker-faces');

-- Allow authenticated users to update their face images
CREATE POLICY "Authenticated users can update face images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'worker-faces');

-- Allow authenticated users to delete face images
CREATE POLICY "Authenticated users can delete face images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'worker-faces');

-- For development/demo: Allow anon access for uploads (remove in production)
CREATE POLICY "Anon upload for demo"
ON storage.objects FOR INSERT
TO anon
WITH CHECK (bucket_id = 'worker-faces');

CREATE POLICY "Anon update for demo"
ON storage.objects FOR UPDATE
TO anon
USING (bucket_id = 'worker-faces');
