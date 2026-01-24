-- ============================================
-- FIX: Add INSERT policy for workers table
-- Run this in Supabase SQL Editor to allow adding new workers
-- ============================================

-- Allow insert access for adding new workers
CREATE POLICY "Allow insert access for managers" ON workers 
    FOR INSERT 
    WITH CHECK (true);

-- Verify policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'workers';
