-- ============================================
-- ADD FOREIGN KEY CONSTRAINT FOR WORKER PROJECT ASSIGNMENT
-- Run this in Supabase SQL Editor (optional - improves data integrity)
-- ============================================

-- Add foreign key constraint if it doesn't exist
-- This ensures that workers can only be assigned to valid projects
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'workers_project_id_fkey'
        AND table_name = 'workers'
    ) THEN
        ALTER TABLE workers 
        ADD CONSTRAINT workers_project_id_fkey 
        FOREIGN KEY (project_id) 
        REFERENCES projects(id) 
        ON DELETE SET NULL;
    END IF;
END $$;

-- Create an index for faster project lookups
CREATE INDEX IF NOT EXISTS idx_workers_project_id ON workers(project_id);

-- ============================================
-- VERIFY: Check workers with their assigned projects
-- ============================================
SELECT 
    w.id,
    w.name,
    w.username,
    w.project_id,
    p.name AS project_name,
    p.status AS project_status
FROM workers w
LEFT JOIN projects p ON w.project_id = p.id
WHERE w.is_active = true
ORDER BY w.name;

-- ============================================
-- OPTIONAL: Assign all workers to a specific project
-- ============================================
-- UPDATE workers SET project_id = '11111111-1111-1111-1111-111111111111' WHERE is_active = true;

-- ============================================
-- OPTIONAL: Remove all project assignments
-- ============================================
-- UPDATE workers SET project_id = NULL WHERE is_active = true;
