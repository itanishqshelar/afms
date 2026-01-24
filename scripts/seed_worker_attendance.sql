-- ============================================
-- SEED WORKER ATTENDANCE DATA
-- Run this script in Supabase SQL Editor
-- ============================================

-- First, ensure we have workers with login credentials
-- Using random Indian names as requested
DELETE FROM workers WHERE username IN ('arjun', 'vikram', 'pradeep', 'santosh', 'ravi', 'anil', 'manish', 'deepak', 'sunil', 'rakesh');

INSERT INTO workers (id, username, password, name, role, email, phone, project_id, is_active) VALUES
  (gen_random_uuid(), 'arjun', 'demo123', 'Arjun Sharma', 'Worker', 'arjun@construction.com', '9876543201', '11111111-1111-1111-1111-111111111111', true),
  (gen_random_uuid(), 'vikram', 'demo123', 'Vikram Singh', 'Worker', 'vikram@construction.com', '9876543202', '11111111-1111-1111-1111-111111111111', true),
  (gen_random_uuid(), 'pradeep', 'demo123', 'Pradeep Kumar', 'Worker', 'pradeep@construction.com', '9876543203', '11111111-1111-1111-1111-111111111111', true),
  (gen_random_uuid(), 'santosh', 'demo123', 'Santosh Yadav', 'Worker', 'santosh@construction.com', '9876543204', '22222222-2222-2222-2222-222222222222', true),
  (gen_random_uuid(), 'ravi', 'demo123', 'Ravi Verma', 'Worker', 'ravi@construction.com', '9876543205', '22222222-2222-2222-2222-222222222222', true),
  (gen_random_uuid(), 'anil', 'demo123', 'Anil Gupta', 'Worker', 'anil@construction.com', '9876543206', '22222222-2222-2222-2222-222222222222', true),
  (gen_random_uuid(), 'manish', 'demo123', 'Manish Tripathi', 'Worker', 'manish@construction.com', '9876543207', '33333333-3333-3333-3333-333333333333', true),
  (gen_random_uuid(), 'deepak', 'demo123', 'Deepak Patel', 'Worker', 'deepak@construction.com', '9876543208', '33333333-3333-3333-3333-333333333333', true),
  (gen_random_uuid(), 'sunil', 'demo123', 'Sunil Reddy', 'Worker', 'sunil@construction.com', '9876543209', '33333333-3333-3333-3333-333333333333', true),
  (gen_random_uuid(), 'rakesh', 'demo123', 'Rakesh Nair', 'Worker', 'rakesh@construction.com', '9876543210', '33333333-3333-3333-3333-333333333333', true)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password,
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  project_id = EXCLUDED.project_id,
  is_active = EXCLUDED.is_active;

-- Add worker_id column to attendance if it doesn't exist
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'attendance' AND column_name = 'worker_id') THEN
    ALTER TABLE attendance ADD COLUMN worker_id UUID;
  END IF;
END $$;

-- Clear old seeded attendance data (optional - comment out if you want to keep existing data)
DELETE FROM attendance WHERE user_name LIKE '%Sharma%' OR user_name LIKE '%Singh%' OR user_name LIKE '%Kumar%' OR user_name LIKE '%Yadav%' OR user_name LIKE '%Verma%' OR user_name LIKE '%Gupta%' OR user_name LIKE '%Tripathi%' OR user_name LIKE '%Patel%' OR user_name LIKE '%Reddy%' OR user_name LIKE '%Nair%';

-- Seed attendance records for past 14 days
-- This creates varied attendance patterns for demonstration
DO $$
DECLARE
  worker RECORD;
  day_offset INT;
  check_in_hour INT;
  check_out_hour INT;
  work_hours NUMERIC;
  attendance_status TEXT;
  attendance_date DATE;
  check_in_time TIMESTAMPTZ;
  check_out_time TIMESTAMPTZ;
BEGIN
  FOR worker IN SELECT id, name, project_id FROM workers WHERE is_active = true AND username IN ('arjun', 'vikram', 'pradeep', 'santosh', 'ravi', 'anil', 'manish', 'deepak', 'sunil', 'rakesh')
  LOOP
    FOR day_offset IN 0..13
    LOOP
      attendance_date := CURRENT_DATE - day_offset;
      
      -- Skip Sundays (day 0)
      IF EXTRACT(DOW FROM attendance_date) = 0 THEN
        CONTINUE;
      END IF;
      
      -- Random absence (about 10% chance)
      IF random() < 0.1 THEN
        INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, status, created_at)
        VALUES (worker.id, worker.id::text, worker.name, 'Worker', worker.project_id, 'absent', attendance_date);
        CONTINUE;
      END IF;
      
      -- Random check-in time between 7:00 and 9:30
      check_in_hour := 7 + floor(random() * 2.5)::INT;
      check_in_time := attendance_date + (check_in_hour || ':' || floor(random() * 60)::INT || ':00')::TIME;
      
      -- For today, some workers might still be checked in
      IF day_offset = 0 AND random() < 0.4 THEN
        INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, status, location, created_at)
        VALUES (
          worker.id, 
          worker.id::text, 
          worker.name, 
          'Worker', 
          worker.project_id, 
          check_in_time, 
          'checked-in',
          '{"lat": 19.0760, "lon": 72.8777}'::jsonb,
          attendance_date
        );
      ELSE
        -- Random check-out time between 17:00 and 19:00
        check_out_hour := 17 + floor(random() * 2)::INT;
        check_out_time := attendance_date + (check_out_hour || ':' || floor(random() * 60)::INT || ':00')::TIME;
        work_hours := EXTRACT(EPOCH FROM (check_out_time - check_in_time)) / 3600;
        
        INSERT INTO attendance (worker_id, user_id, user_name, role, project_id, check_in, check_out, work_hours, status, location, created_at)
        VALUES (
          worker.id, 
          worker.id::text, 
          worker.name, 
          'Worker', 
          worker.project_id, 
          check_in_time, 
          check_out_time, 
          round(work_hours::numeric, 2),
          'present',
          '{"lat": 19.0760, "lon": 72.8777}'::jsonb,
          attendance_date
        );
      END IF;
    END LOOP;
  END LOOP;
END $$;

-- Show summary
SELECT 
  'Workers seeded: ' || COUNT(DISTINCT id)::text AS summary
FROM workers 
WHERE username IN ('arjun', 'vikram', 'pradeep', 'santosh', 'ravi', 'anil', 'manish', 'deepak', 'sunil', 'rakesh');

SELECT 
  'Attendance records created: ' || COUNT(*)::text AS summary
FROM attendance 
WHERE worker_id IN (SELECT id FROM workers WHERE username IN ('arjun', 'vikram', 'pradeep', 'santosh', 'ravi', 'anil', 'manish', 'deepak', 'sunil', 'rakesh'));

-- ============================================
-- WORKER LOGIN CREDENTIALS SUMMARY
-- ============================================
-- | Username  | Password | Name             |
-- |-----------|----------|------------------|
-- | arjun     | demo123  | Arjun Sharma     |
-- | vikram    | demo123  | Vikram Singh     |
-- | pradeep   | demo123  | Pradeep Kumar    |
-- | santosh   | demo123  | Santosh Yadav    |
-- | ravi      | demo123  | Ravi Verma       |
-- | anil      | demo123  | Anil Gupta       |
-- | manish    | demo123  | Manish Tripathi  |
-- | deepak    | demo123  | Deepak Patel     |
-- | sunil     | demo123  | Sunil Reddy      |
-- | rakesh    | demo123  | Rakesh Nair      |
-- ============================================
