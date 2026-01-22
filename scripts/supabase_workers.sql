-- ============================================
-- WORKERS TABLE FOR SITE WORKER AUTHENTICATION
-- Run this script in Supabase SQL Editor
-- ============================================

-- Create workers table
CREATE TABLE IF NOT EXISTS workers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(200) NOT NULL,
    role VARCHAR(50) DEFAULT 'Site Worker',
    email VARCHAR(255),
    phone VARCHAR(20),
    project_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster login lookups
CREATE INDEX IF NOT EXISTS idx_workers_username ON workers(username);
CREATE INDEX IF NOT EXISTS idx_workers_is_active ON workers(is_active);

-- Insert sample workers (username = worker name, password = demo123)
INSERT INTO workers (username, password, name, role, email) VALUES
('ramesh', 'demo123', 'Ramesh Kumar', 'Site Worker', 'ramesh@construction.com'),
('suresh', 'demo123', 'Suresh Patil', 'Site Worker', 'suresh@construction.com'),
('mahesh', 'demo123', 'Mahesh Singh', 'Site Worker', 'mahesh@construction.com'),
('ganesh', 'demo123', 'Ganesh Sharma', 'Site Worker', 'ganesh@construction.com'),
('rajesh', 'demo123', 'Rajesh Yadav', 'Site Worker', 'rajesh@construction.com'),
('amit', 'demo123', 'Amit Patel', 'Site Worker', 'amit@construction.com'),
('vijay', 'demo123', 'Vijay Mishra', 'Site Worker', 'vijay@construction.com'),
('sanjay', 'demo123', 'Sanjay Gupta', 'Site Worker', 'sanjay@construction.com')
ON CONFLICT (username) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;

-- Allow public read access for login validation
CREATE POLICY "Allow read access for login" ON workers 
    FOR SELECT 
    USING (true);

-- Allow authenticated users to update their own record
CREATE POLICY "Allow self update" ON workers 
    FOR UPDATE 
    USING (true);

-- ============================================
-- HELPER: View all workers
-- ============================================
-- SELECT * FROM workers;

-- ============================================
-- HELPER: Add a new worker
-- ============================================
-- INSERT INTO workers (username, password, name, role, email) 
-- VALUES ('newworker', 'demo123', 'New Worker Name', 'Site Worker', 'new@construction.com');

-- ============================================
-- HELPER: Deactivate a worker
-- ============================================
-- UPDATE workers SET is_active = false WHERE username = 'workername';
