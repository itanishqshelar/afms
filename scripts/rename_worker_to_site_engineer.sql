-- SQL Script to update worker roles from 'Site Worker' to 'Site Engineer'
-- Run this script in your Supabase SQL Editor

-- Update all existing workers with role 'Site Worker' to 'Site Engineer'
UPDATE workers 
SET role = 'Site Engineer',
    updated_at = NOW()
WHERE role = 'Site Worker';

-- Verify the update
SELECT id, name, username, role, updated_at 
FROM workers 
ORDER BY name;
