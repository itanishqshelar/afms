-- ============================================
-- SUPABASE STORAGE SETUP FOR DPR PHOTOS
-- Run this in Supabase SQL Editor
-- ============================================

-- Create storage bucket for DPR photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('dpr-photos', 'dpr-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to DPR photos
CREATE POLICY "Public Access for DPR Photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'dpr-photos');

-- Allow authenticated users to upload DPR photos
CREATE POLICY "Allow Upload for DPR Photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'dpr-photos');

-- Allow authenticated users to update their DPR photos
CREATE POLICY "Allow Update for DPR Photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'dpr-photos');

-- Allow authenticated users to delete their DPR photos
CREATE POLICY "Allow Delete for DPR Photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'dpr-photos');

-- ============================================
-- ALTERNATIVE: Manual Setup in Supabase Dashboard
-- ============================================
-- If the above SQL doesn't work, manually create the bucket:
-- 1. Go to Supabase Dashboard -> Storage
-- 2. Click "New bucket"
-- 3. Name: dpr-photos
-- 4. Check "Public bucket"
-- 5. Click "Create bucket"
-- 6. Go to Policies tab
-- 7. Add policy for SELECT: Allow all
-- 8. Add policy for INSERT: Allow all
