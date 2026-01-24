-- ============================================
-- MIGRATION: Add geofence radius to projects table
-- Run this in Supabase SQL Editor
-- ============================================

-- Add geofence_radius column for storing the boundary radius in meters
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS geofence_radius DOUBLE PRECISION DEFAULT 100;

-- Add a comment to document this field
COMMENT ON COLUMN projects.geofence_radius IS 'Geofence radius in meters for project site boundary';

-- Verify the column was added
SELECT column_name, data_type, column_default
FROM information_schema.columns 
WHERE table_name = 'projects' 
AND column_name = 'geofence_radius';
