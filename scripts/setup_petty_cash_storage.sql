-- ============================================
-- SETUP SUPABASE STORAGE FOR PETTY CASH PHOTOS
-- Run this in Supabase SQL Editor
-- ============================================

-- Create storage bucket for petty cash expense photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('petty-cash-photos', 'petty-cash-photos', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Allow anyone to upload photos (can be restricted later)
CREATE POLICY "Allow public upload to petty-cash-photos"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'petty-cash-photos');

-- Allow anyone to view photos
CREATE POLICY "Allow public read from petty-cash-photos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'petty-cash-photos');

-- Allow anyone to delete their own photos (optional)
CREATE POLICY "Allow public delete from petty-cash-photos"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'petty-cash-photos');

-- ============================================
-- NOTES
-- ============================================
-- Photos will be stored in the path format:
-- petty-cash-photos/{worker_username}/{transaction_id}_{timestamp}.jpg
-- Example: petty-cash-photos/ganesh/txn-1234567890_1706180000.jpg
