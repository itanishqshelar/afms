-- ============================================
-- UPDATE WORKERS WITH PROJECT ASSIGNMENTS
-- Run this in Supabase SQL Editor
-- ============================================

-- First, let's see what projects exist
-- SELECT id, name FROM projects;

-- Update workers with project assignments
-- Using project IDs from your projects table
-- Adjust these UUIDs to match your actual project IDs

-- Option 1: If your projects use simple IDs like 'proj-1', 'proj-2', etc.
UPDATE workers SET project_id = NULL; -- Reset first

-- Option 2: Update with actual UUIDs from your projects table
-- Run this query first to get your project IDs:
-- SELECT id, name FROM projects LIMIT 5;

-- Then update workers (replace the UUIDs with your actual project IDs):
/*
UPDATE workers SET project_id = 'YOUR-PROJECT-1-UUID' WHERE username IN ('ramesh', 'suresh', 'amit', 'vijay');
UPDATE workers SET project_id = 'YOUR-PROJECT-2-UUID' WHERE username IN ('mahesh', 'ganesh');
UPDATE workers SET project_id = 'YOUR-PROJECT-3-UUID' WHERE username IN ('rajesh', 'sanjay');
*/

-- ============================================
-- CREATE MOCK ATTENDANCE FOR TODAY
-- This will show 5 workers as "On Site" and 3 as "Absent"
-- ============================================

-- Clear today's attendance first (optional)
DELETE FROM attendance WHERE DATE(check_in) = CURRENT_DATE;

-- Insert attendance for present workers (Ganesh, Rajesh, Sanjay are ABSENT)
INSERT INTO attendance (user_name, role, check_in, status, location) VALUES
('Ramesh Kumar', 'Site Worker', CURRENT_DATE + TIME '08:15:00', 'checked-in', '{"lat": 19.0760, "lon": 72.8777}'),
('Suresh Patil', 'Site Worker', CURRENT_DATE + TIME '08:30:00', 'checked-in', '{"lat": 19.0760, "lon": 72.8777}'),
('Mahesh Singh', 'Site Worker', CURRENT_DATE + TIME '08:45:00', 'checked-in', '{"lat": 18.5204, "lon": 73.8567}'),
('Amit Patel', 'Site Worker', CURRENT_DATE + TIME '09:15:00', 'checked-in', '{"lat": 19.0760, "lon": 72.8777}'),
('Vijay Mishra', 'Site Worker', CURRENT_DATE + TIME '08:20:00', 'checked-in', '{"lat": 19.0760, "lon": 72.8777}');

-- Ganesh Sharma - ABSENT (for demo)
-- Rajesh Yadav - ABSENT (for demo)  
-- Sanjay Gupta - ABSENT (for demo)

-- ============================================
-- VERIFY THE DATA
-- ============================================
SELECT 'Workers:' as info;
SELECT id, username, name, project_id FROM workers ORDER BY name;

SELECT 'Today Attendance:' as info;
SELECT user_name, check_in, check_out, status FROM attendance WHERE DATE(check_in) = CURRENT_DATE;
