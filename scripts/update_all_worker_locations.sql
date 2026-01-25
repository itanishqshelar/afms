-- ============================================
-- UPDATE ALL WORKER LOCATIONS TO PROJECT SITES
-- Run this in Supabase SQL Editor
-- This ensures all workers with assigned projects appear on the Site Map
-- ============================================

-- STEP 1: Show current workers and their assignment status
SELECT 'CURRENT WORKERS STATUS:' AS info;
SELECT 
    w.id,
    w.name,
    w.username,
    w.role,
    w.project_id,
    p.name AS project_name,
    p.location_lat AS project_lat,
    p.location_lng AS project_lng,
    w.current_location
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY w.name;

-- STEP 2: Update ALL workers with assigned projects to have current_location
-- This places them at their project's location with small random offsets
UPDATE workers w
SET 
    current_location = jsonb_build_object(
        'lat', p.location_lat + (random() * 0.0008 - 0.0004),  -- ~40m offset
        'lon', p.location_lng + (random() * 0.0008 - 0.0004),
        'accuracy', 15
    ),
    location_updated_at = NOW()
FROM projects p
WHERE w.project_id = p.id 
AND w.is_active = true
AND p.location_lat IS NOT NULL
AND p.location_lng IS NOT NULL;

-- STEP 3: Verify the updates
SELECT 'UPDATED WORKERS WITH LOCATIONS:' AS info;
SELECT 
    w.name AS worker_name,
    w.username,
    w.role,
    p.name AS project_name,
    p.location_lat AS project_lat,
    p.location_lng AS project_lng,
    p.geofence_radius,
    w.current_location->>'lat' AS worker_lat,
    w.current_location->>'lon' AS worker_lon,
    w.location_updated_at
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
AND w.current_location IS NOT NULL
ORDER BY p.name, w.name;

-- STEP 4: Show workers who still don't have locations (no project or project has no coordinates)
SELECT 'WORKERS WITHOUT LOCATIONS (need project assignment or project needs coordinates):' AS info;
SELECT 
    w.name,
    w.username,
    w.role,
    CASE 
        WHEN w.project_id IS NULL THEN 'No project assigned'
        WHEN p.location_lat IS NULL THEN 'Project has no GPS coordinates'
        ELSE 'Unknown issue'
    END AS reason
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
AND w.current_location IS NULL
ORDER BY w.name;

-- STEP 5: Summary
SELECT 
    (SELECT COUNT(*) FROM workers WHERE is_active = true) AS total_active_workers,
    (SELECT COUNT(*) FROM workers WHERE is_active = true AND current_location IS NOT NULL) AS workers_with_location,
    (SELECT COUNT(*) FROM workers WHERE is_active = true AND project_id IS NOT NULL) AS workers_with_project,
    (SELECT COUNT(*) FROM projects WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL) AS projects_with_gps;
