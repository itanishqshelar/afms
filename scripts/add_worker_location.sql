-- ============================================
-- ADD LOCATION TRACKING COLUMNS TO WORKERS TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- Add current_location column (JSONB to store lat/lon)
ALTER TABLE workers 
ADD COLUMN IF NOT EXISTS current_location JSONB;

-- Add location_updated_at timestamp
ALTER TABLE workers 
ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ;

-- Add comments for documentation
COMMENT ON COLUMN workers.current_location IS 'Current GPS location of the worker (lat, lon, accuracy)';
COMMENT ON COLUMN workers.location_updated_at IS 'Timestamp of last location update';

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_workers_location_updated ON workers(location_updated_at);

-- ============================================
-- VERIFY: Check workers with their locations
-- ============================================
SELECT 
    w.name,
    w.username,
    w.current_location,
    w.location_updated_at,
    p.name AS project_name
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY w.location_updated_at DESC NULLS LAST;
