-- ============================================
-- SEED ATTENDANCE FOR EXISTING WORKERS
-- Some workers marked as PRESENT, some CHECKED-IN, some ABSENT
-- Run this script in Supabase SQL Editor
-- ============================================

-- STEP 1: Show current workers in database
SELECT 'EXISTING WORKERS:' AS info;
SELECT id, name, username, role FROM workers WHERE is_active = true ORDER BY name;

-- STEP 2: Clear ALL old attendance data (fresh start)
TRUNCATE TABLE attendance;

-- STEP 3: Insert TODAY's attendance for MOST workers (skip some to make them absent)
-- We'll skip every 4th and 5th worker to make them absent
INSERT INTO attendance (user_name, user_id, worker_id, role, check_in, status, location, created_at)
SELECT 
    w.name AS user_name,
    w.id::text AS user_id,
    w.id AS worker_id,
    COALESCE(w.role, 'Worker') AS role,
    NOW() - (random() * INTERVAL '3 hours') AS check_in,
    'checked-in' AS status,
    '{"lat": 19.0760, "lon": 72.8777}'::jsonb AS location,
    NOW() AS created_at
FROM (
    SELECT *, ROW_NUMBER() OVER (ORDER BY name) AS rn
    FROM workers 
    WHERE is_active = true AND name IS NOT NULL
) w
WHERE w.rn % 5 NOT IN (4, 0);  -- Skip every 4th and 5th worker (about 40% absent)

-- STEP 4: Update some workers to show as PRESENT (checked out with work hours)
UPDATE attendance 
SET 
    check_out = check_in + INTERVAL '8 hours' + (random() * INTERVAL '2 hours'),
    work_hours = ROUND((8 + random() * 2)::numeric, 2),
    status = 'present'
WHERE id IN (
    SELECT id FROM attendance ORDER BY user_name LIMIT 4
);

-- STEP 5: Verify the inserted data
SELECT 'TODAY ATTENDANCE STATUS:' AS info;
SELECT 
    user_name, 
    role, 
    status, 
    TO_CHAR(check_in AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_in_time,
    TO_CHAR(check_out AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_out_time,
    work_hours
FROM attendance 
ORDER BY status DESC, user_name;

-- STEP 6: Show workers who are ABSENT (no attendance record)
SELECT 'ABSENT WORKERS (no attendance today):' AS info;
SELECT w.name, w.username, w.role
FROM workers w
LEFT JOIN attendance a ON w.id = a.worker_id
WHERE w.is_active = true
AND a.id IS NULL
ORDER BY w.name;

-- STEP 7: Summary
SELECT 
    (SELECT COUNT(*) FROM workers WHERE is_active = true) AS total_workers,
    COUNT(*) AS with_attendance,
    COUNT(*) FILTER (WHERE status = 'checked-in') AS checked_in,
    COUNT(*) FILTER (WHERE status = 'present') AS present,
    (SELECT COUNT(*) FROM workers WHERE is_active = true) - COUNT(*) AS absent
FROM attendance;
