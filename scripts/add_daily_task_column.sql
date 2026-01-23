-- ============================================
-- ADD DAILY TASK COLUMN TO WORKERS TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- Add daily_task column to workers table
ALTER TABLE workers 
ADD COLUMN IF NOT EXISTS daily_task TEXT;

-- Add a comment for documentation
COMMENT ON COLUMN workers.daily_task IS 'Current daily task assigned to the worker by the project manager';

-- ============================================
-- VERIFY: Check the updated workers table structure
-- ============================================
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'workers'
ORDER BY ordinal_position;

-- ============================================
-- OPTIONAL: Update some workers with sample tasks
-- ============================================
-- UPDATE workers SET daily_task = 'Foundation excavation work' WHERE username = 'ramesh';
-- UPDATE workers SET daily_task = 'Steel reinforcement installation' WHERE username = 'suresh';
-- UPDATE workers SET daily_task = 'Concrete pouring' WHERE username = 'mahesh';

-- ============================================
-- VIEW: Workers with their assigned tasks
-- ============================================
SELECT 
    w.name,
    w.username,
    p.name AS project_name,
    w.daily_task
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY w.name;
