-- ============================================
-- SEED ATTENDANCE FOR GANESH SHARMA'S WORKERS
-- Run this in Supabase SQL Editor
-- ============================================

-- First, let's find Ganesh Sharma's project ID
-- Ganesh Sharma is a Site Engineer

DO $$
DECLARE
  ganesh_project_id UUID;
  today_date DATE := CURRENT_DATE;
BEGIN
  -- Get Ganesh's project_id
  SELECT project_id INTO ganesh_project_id FROM workers WHERE username = 'ganesh' LIMIT 1;
  
  -- If Ganesh doesn't have a project, assign him to one (e.g., the second seeded project)
  IF ganesh_project_id IS NULL THEN
     -- Try to find a project that is NOT the one Ramesh is assigned to (just to spread them out)
     SELECT id INTO ganesh_project_id FROM projects ORDER BY created_at DESC LIMIT 1;
     
     -- Update Ganesh with this project
     UPDATE workers SET project_id = ganesh_project_id WHERE username = 'ganesh';
     RAISE NOTICE 'Assigned Ganesh to project %', ganesh_project_id;
  ELSE
     RAISE NOTICE 'Ganesh project ID: %', ganesh_project_id;
  END IF;

  -- Create/Update workers for Ganesh
  -- We'll use some Indian names
  INSERT INTO workers (id, username, password, name, role, email, phone, project_id, is_active) 
  VALUES 
    (gen_random_uuid(), 'mohan', 'demo123', 'Mohan Das', 'Worker', 'mohan@construction.com', '9876543221', ganesh_project_id, true),
    (gen_random_uuid(), 'sohan', 'demo123', 'Sohan Lal', 'Worker', 'sohan@construction.com', '9876543222', ganesh_project_id, true),
    (gen_random_uuid(), 'dinesh', 'demo123', 'Dinesh Karthik', 'Worker', 'dinesh@construction.com', '9876543223', ganesh_project_id, true),
    (gen_random_uuid(), 'karan', 'demo123', 'Karan Johar', 'Worker', 'karan@construction.com', '9876543224', ganesh_project_id, true),
    (gen_random_uuid(), 'arun', 'demo123', 'Arun Jaitley', 'Worker', 'arun@construction.com', '9876543225', ganesh_project_id, true)
  ON CONFLICT (username) DO UPDATE SET
    project_id = ganesh_project_id,
    role = 'Worker',
    is_active = true;

  -- Clear existing attendance for these workers today
  DELETE FROM attendance 
  WHERE worker_id IN (SELECT id FROM workers WHERE username IN ('mohan', 'sohan', 'dinesh', 'karan', 'arun')) 
  AND DATE(created_at) = today_date;
  
  -- Insert attendance records for today
  
  -- Mohan - Present
  INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
  SELECT id, id::text, name, 'Worker', project_id, 
         today_date + TIME '08:00:00', 
         today_date + TIME '17:00:00', 
         9.0, 'present', '{"lat": 19.0760, "lon": 72.8777}'::jsonb, today_date
  FROM workers WHERE username = 'mohan';

  -- Sohan - Present (Checked In only)
  INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, status, location, created_at)
  SELECT id, id::text, name, 'Worker', project_id, 
         today_date + TIME '08:30:00', 
         'checked-in', '{"lat": 19.0760, "lon": 72.8777}'::jsonb, today_date
  FROM workers WHERE username = 'sohan';

  -- Dinesh - Absent
  INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, status, created_at)
  SELECT id, id::text, name, 'Worker', project_id, 
         'absent', today_date
  FROM workers WHERE username = 'dinesh';

  -- Karan - Present
  INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
  SELECT id, id::text, name, 'Worker', project_id, 
         today_date + TIME '09:00:00', 
         today_date + TIME '18:00:00', 
         9.0, 'present', '{"lat": 19.0760, "lon": 72.8777}'::jsonb, today_date
  FROM workers WHERE username = 'karan';

END $$;

-- Verify
SELECT name, role, project_id FROM workers WHERE username IN ('mohan', 'sohan', 'dinesh', 'karan', 'arun', 'ganesh');
