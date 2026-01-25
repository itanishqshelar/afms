-- ============================================
-- DEMO SETUP: ASSIGN WORKERS TO PROJECTS
-- Run this in Supabase SQL Editor BEFORE the demo
-- This assigns workers/site engineers to projects so they appear on the Site Map
-- ============================================

-- STEP 1: First, let's see what workers and projects exist
SELECT 'CURRENT WORKERS:' AS info;
SELECT id, name, username, role, project_id 
FROM workers WHERE is_active = true ORDER BY name;

SELECT 'CURRENT PROJECTS WITH GPS:' AS info;
SELECT id, name, location, location_lat, location_lng, geofence_radius 
FROM projects 
WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL
ORDER BY name;

-- STEP 2: Get project IDs (run this to see the actual IDs in your database)
-- Then use them in STEP 3 below

-- STEP 3: Assign workers to projects
-- Replace the project IDs below with actual IDs from your database
-- You can get them from STEP 2 output

-- Option A: Assign ALL workers to the first project with GPS coordinates
UPDATE workers w
SET project_id = (
    SELECT id FROM projects 
    WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL 
    LIMIT 1
)
WHERE w.is_active = true 
AND w.project_id IS NULL;

-- Option B: Distribute workers across different projects (uncomment and customize)
-- Example: Assign first 3 workers to project 1, next 3 to project 2, etc.
/*
WITH ranked_workers AS (
    SELECT id, name, ROW_NUMBER() OVER (ORDER BY name) as rn
    FROM workers 
    WHERE is_active = true
),
ranked_projects AS (
    SELECT id, name, ROW_NUMBER() OVER (ORDER BY name) as rn
    FROM projects 
    WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL
)
UPDATE workers w
SET project_id = (
    SELECT p.id FROM ranked_projects p
    WHERE ((SELECT rn FROM ranked_workers WHERE id = w.id) - 1) % 
          (SELECT COUNT(*) FROM ranked_projects) + 1 = p.rn
)
WHERE w.is_active = true;
*/

-- STEP 4: Verify assignments
SELECT 'WORKERS WITH ASSIGNED PROJECTS:' AS info;
SELECT 
    w.name AS worker_name,
    w.username,
    w.role,
    p.name AS project_name,
    p.location AS project_location,
    p.geofence_radius
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY p.name, w.name;

-- STEP 5: Summary
SELECT 
    'SUMMARY' AS info,
    (SELECT COUNT(*) FROM workers WHERE is_active = true) AS total_workers,
    (SELECT COUNT(*) FROM workers WHERE is_active = true AND project_id IS NOT NULL) AS assigned_workers,
    (SELECT COUNT(*) FROM projects WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL) AS projects_with_gps;
