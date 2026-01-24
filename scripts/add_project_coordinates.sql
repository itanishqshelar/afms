-- ============================================
-- MIGRATION: Add location coordinates to projects table
-- Run this in Supabase SQL Editor
-- ============================================

-- Add latitude and longitude columns for map integration
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS location_lat DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS location_lng DOUBLE PRECISION;

-- Add a comment to document these fields
COMMENT ON COLUMN projects.location_lat IS 'Latitude coordinate for map integration';
COMMENT ON COLUMN projects.location_lng IS 'Longitude coordinate for map integration';

-- Verify the columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'projects' 
AND column_name IN ('location_lat', 'location_lng');
