-- ============================================
-- ASSIGN WORKERS TO ACTIVE PROJECTS
-- Run this script in Supabase SQL Editor
-- ============================================

-- This script assigns the 8 workers to the 3 active projects
-- Distribution: balanced across all 3 projects

-- Project UUIDs:
-- proj-1 (Residential Complex): 11111111-1111-1111-1111-111111111111
-- proj-2 (Commercial Mall):     22222222-2222-2222-2222-222222222222
-- proj-3 (Highway Bridge):      33333333-3333-3333-3333-333333333333

-- Update worker project assignments
-- Distribution: 3 workers to proj-1, 3 workers to proj-2, 2 workers to proj-3

UPDATE workers SET project_id = '11111111-1111-1111-1111-111111111111' WHERE username = 'ramesh';
UPDATE workers SET project_id = '22222222-2222-2222-2222-222222222222' WHERE username = 'suresh';
UPDATE workers SET project_id = '33333333-3333-3333-3333-333333333333' WHERE username = 'mahesh';
UPDATE workers SET project_id = '11111111-1111-1111-1111-111111111111' WHERE username = 'ganesh';
UPDATE workers SET project_id = '22222222-2222-2222-2222-222222222222' WHERE username = 'rajesh';
UPDATE workers SET project_id = '33333333-3333-3333-3333-333333333333' WHERE username = 'amit';
UPDATE workers SET project_id = '11111111-1111-1111-1111-111111111111' WHERE username = 'vijay';
UPDATE workers SET project_id = '22222222-2222-2222-2222-222222222222' WHERE username = 'sanjay';

-- Verify the assignments
SELECT 
    w.name AS worker_name,
    w.username,
    p.name AS project_name,
    p.location
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY p.name, w.name;

-- Summary by project
SELECT 
    p.name AS project_name,
    COUNT(w.id) AS worker_count
FROM projects p
LEFT JOIN workers w ON w.project_id = p.id AND w.is_active = true
WHERE p.status = 'active'
GROUP BY p.id, p.name
ORDER BY p.name;
