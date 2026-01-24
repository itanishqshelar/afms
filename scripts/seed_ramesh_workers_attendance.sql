-- ============================================
-- SEED ATTENDANCE FOR RAMESH KUMAR'S WORKERS
-- Run this in Supabase SQL Editor
-- ============================================

-- First, let's find Ramesh Kumar's project ID
-- Ramesh Kumar is a Site Engineer assigned to "Commercial Mall Construction"

-- Get the project ID that Ramesh is assigned to
DO $$
DECLARE
  ramesh_project_id UUID;
  worker RECORD;
  today_date DATE := CURRENT_DATE;
BEGIN
  -- Get Ramesh's project_id
  SELECT project_id INTO ramesh_project_id FROM workers WHERE username = 'ramesh' LIMIT 1;
  
  IF ramesh_project_id IS NULL THEN
    RAISE NOTICE 'Ramesh Kumar not found or has no project assigned';
    RETURN;
  END IF;
  
  RAISE NOTICE 'Ramesh project ID: %', ramesh_project_id;
  
  -- Update workers to be assigned to Ramesh's project (using a subset)
  UPDATE workers 
  SET project_id = ramesh_project_id 
  WHERE username IN ('amit', 'anil', 'ravi', 'santosh') AND project_id IS NULL;
  
  -- Clear existing attendance for these workers today
  DELETE FROM attendance 
  WHERE worker_id IN (SELECT id FROM workers WHERE username IN ('amit', 'anil', 'ravi', 'santosh'));
  
  -- Insert attendance records with actual check-in and check-out times
  FOR worker IN 
    SELECT id, name, username FROM workers 
    WHERE username IN ('amit', 'anil', 'ravi', 'santosh')
  LOOP
    -- Amit Patel - Absent
    IF worker.username = 'amit' THEN
      INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, status, created_at)
      VALUES (worker.id, worker.id::text, worker.name, 'Worker', ramesh_project_id, 'absent', today_date);
    
    -- Anil Gupta - Present (checked out)
    ELSIF worker.username = 'anil' THEN
      INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
      VALUES (
        worker.id, 
        worker.id::text, 
        worker.name, 
        'Worker', 
        ramesh_project_id, 
        today_date + TIME '08:30:00',
        today_date + TIME '17:45:00',
        9.25,
        'present',
        '{"lat": 19.0760, "lon": 72.8777}'::jsonb,
        today_date
      );
    
    -- Ravi Verma - Present (checked out)
    ELSIF worker.username = 'ravi' THEN
      INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
      VALUES (
        worker.id, 
        worker.id::text, 
        worker.name, 
        'Worker', 
        ramesh_project_id, 
        today_date + TIME '09:15:00',
        today_date + TIME '18:30:00',
        9.25,
        'present',
        '{"lat": 19.0760, "lon": 72.8777}'::jsonb,
        today_date
      );
    
    -- Santosh Yadav - Present (checked out)
    ELSIF worker.username = 'santosh' THEN
      INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
      VALUES (
        worker.id, 
        worker.id::text, 
        worker.name, 
        'Worker', 
        ramesh_project_id, 
        today_date + TIME '07:45:00',
        today_date + TIME '16:15:00',
        8.5,
        'present',
        '{"lat": 19.0760, "lon": 72.8777}'::jsonb,
        today_date
      );
    END IF;
  END LOOP;
END $$;

-- Also insert/update the workers if they don't exist
INSERT INTO workers (id, username, password, name, role, email, phone, project_id, is_active) 
SELECT 
  gen_random_uuid(), 
  w.username, 
  'demo123', 
  w.name, 
  'Worker', 
  w.email, 
  w.phone,
  (SELECT project_id FROM workers WHERE username = 'ramesh' LIMIT 1),
  true
FROM (VALUES 
  ('amit', 'Amit Patel', 'amit@construction.com', '9876543211'),
  ('anil', 'Anil Gupta', 'anil@construction.com', '9876543206'),
  ('ravi', 'Ravi Verma', 'ravi@construction.com', '9876543205'),
  ('santosh', 'Santosh Yadav', 'santosh@construction.com', '9876543204')
) AS w(username, name, email, phone)
WHERE NOT EXISTS (SELECT 1 FROM workers WHERE workers.username = w.username)
ON CONFLICT (username) DO UPDATE SET
  project_id = (SELECT project_id FROM workers WHERE username = 'ramesh' LIMIT 1),
  role = 'Worker',
  is_active = true;

-- Verify results
SELECT 
  w.name, 
  w.username, 
  a.status,
  to_char(a.check_in, 'HH:MI AM') as check_in_time,
  to_char(a.check_out, 'HH:MI AM') as check_out_time,
  a.work_hours
FROM workers w
LEFT JOIN attendance a ON a.worker_id = w.id AND DATE(a.created_at) = CURRENT_DATE
WHERE w.project_id = (SELECT project_id FROM workers WHERE username = 'ramesh' LIMIT 1)
ORDER BY w.name;
