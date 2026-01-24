-- ============================================
-- MOCK WORKER LOCATIONS AT ACTUAL PROJECT SITES
-- Run this in Supabase SQL Editor
-- This script places workers at their ASSIGNED project's actual location
-- ============================================

-- Update all workers with assigned projects to be at their project's location
-- with small random offsets (within 50m of project center)

-- First, let's see what projects exist and their coordinates
-- SELECT id, name, location_lat, location_lng, geofence_radius FROM projects;

-- Update Ramesh Kumar to his assigned project location
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0004 - 0.0002),  -- ~20m offset
        'lon', p.location_lng + (random() * 0.0004 - 0.0002),
        'accuracy', 10
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.username = 'ramesh'
AND p.location_lat IS NOT NULL;

-- Update Suresh Patil to his assigned project location
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0004 - 0.0002),
        'lon', p.location_lng + (random() * 0.0004 - 0.0002),
        'accuracy', 8
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.username = 'suresh'
AND p.location_lat IS NOT NULL;

-- Update Mahesh Singh to his assigned project location
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0004 - 0.0002),
        'lon', p.location_lng + (random() * 0.0004 - 0.0002),
        'accuracy', 12
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.username = 'mahesh'
AND p.location_lat IS NOT NULL;

-- Update Ganesh Sharma to his assigned project location
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0004 - 0.0002),
        'lon', p.location_lng + (random() * 0.0004 - 0.0002),
        'accuracy', 6
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.username = 'ganesh'
AND p.location_lat IS NOT NULL;

-- Update Rajesh Yadav to his assigned project location
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0004 - 0.0002),
        'lon', p.location_lng + (random() * 0.0004 - 0.0002),
        'accuracy', 15
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.username = 'rajesh'
AND p.location_lat IS NOT NULL;

-- VERIFICATION: Check the updated worker locations
SELECT 
    w.name AS worker_name,
    w.username,
    w.current_location,
    p.name AS project_name,
    p.location_lat AS project_lat,
    p.location_lng AS project_lng,
    p.geofence_radius
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.username IN ('ramesh', 'suresh', 'mahesh', 'ganesh', 'rajesh')
ORDER BY p.name, w.name;
