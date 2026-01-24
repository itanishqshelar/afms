-- Migration: Add face_image_url column to workers table for facial attendance
-- Run this in Supabase SQL Editor

-- Add face_image_url column to store the worker's registered face photo URL
ALTER TABLE workers 
ADD COLUMN IF NOT EXISTS face_image_url TEXT;

-- Add face_registered_at column to track when face was registered
ALTER TABLE workers 
ADD COLUMN IF NOT EXISTS face_registered_at TIMESTAMP WITH TIME ZONE;

-- Add comment for documentation
COMMENT ON COLUMN workers.face_image_url IS 'URL to the worker registered face image stored in Supabase Storage';
COMMENT ON COLUMN workers.face_registered_at IS 'Timestamp when the worker face was registered';

-- Create storage bucket for worker face images (run separately if needed)
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('worker-faces', 'worker-faces', true)
-- ON CONFLICT (id) DO NOTHING;

-- Add face_verified column to attendance table to track if check-in was verified with face
ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS face_verified BOOLEAN DEFAULT false;

ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS face_image_url TEXT;

COMMENT ON COLUMN attendance.face_verified IS 'Whether the attendance check-in was verified using facial recognition';
COMMENT ON COLUMN attendance.face_image_url IS 'URL to the face image captured during check-in';
