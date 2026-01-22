-- ============================================
-- SUPABASE SCHEMA FOR AFMS
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROJECTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    location TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on-hold')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    start_date DATE,
    estimated_end_date DATE,
    budget NUMERIC(15, 2),
    spent NUMERIC(15, 2) DEFAULT 0,
    client TEXT,
    site_engineer TEXT,
    contractor TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TASKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    assigned_to TEXT,
    start_date DATE,
    end_date DATE,
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MATERIAL REQUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS material_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    project_name TEXT,
    requested_by TEXT NOT NULL,
    request_date DATE DEFAULT CURRENT_DATE,
    required_by DATE,
    items JSONB NOT NULL DEFAULT '[]',
    estimated_cost NUMERIC(15, 2),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    remarks TEXT,
    approved_by TEXT,
    approval_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ATTENDANCE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    user_name TEXT NOT NULL,
    role TEXT,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    check_in TIMESTAMPTZ,
    check_out TIMESTAMPTZ,
    location JSONB,
    work_hours NUMERIC(4, 2),
    status TEXT DEFAULT 'checked-in' CHECK (status IN ('checked-in', 'present', 'absent')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DAILY PROGRESS REPORTS (DPRs) TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS dprs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    project_name TEXT,
    date DATE DEFAULT CURRENT_DATE,
    submitted_by TEXT NOT NULL,
    work_description TEXT,
    quantity TEXT,
    labor_count INTEGER DEFAULT 0,
    materials JSONB DEFAULT '[]',
    photos TEXT[] DEFAULT '{}',
    weather TEXT,
    location JSONB,
    remarks TEXT,
    status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INVOICES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number TEXT UNIQUE NOT NULL,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    project_name TEXT,
    client_name TEXT,
    issue_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    items JSONB NOT NULL DEFAULT '[]',
    subtotal NUMERIC(15, 2) DEFAULT 0,
    gst NUMERIC(15, 2) DEFAULT 0,
    total NUMERIC(15, 2) DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
    paid_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_material_requests_status ON material_requests(status);
CREATE INDEX IF NOT EXISTS idx_material_requests_project_id ON material_requests(project_id);
CREATE INDEX IF NOT EXISTS idx_attendance_check_in ON attendance(check_in);
CREATE INDEX IF NOT EXISTS idx_dprs_project_id ON dprs(project_id);
CREATE INDEX IF NOT EXISTS idx_dprs_date ON dprs(date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

-- ============================================
-- ROW LEVEL SECURITY (RLS) - Disabled for now
-- Enable these when you add authentication
-- ============================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE dprs ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (anonymous access)
CREATE POLICY "Allow all access to projects" ON projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to tasks" ON tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to material_requests" ON material_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to attendance" ON attendance FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to dprs" ON dprs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to invoices" ON invoices FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- SEED DATA (Initial mock data migration)
-- ============================================

-- Insert Projects
INSERT INTO projects (id, name, code, location, status, progress, start_date, estimated_end_date, budget, spent, client, site_engineer, contractor) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Residential Complex - Tower A', 'RC-A-2024', 'Mumbai, Maharashtra', 'active', 65, '2024-01-15', '2025-06-30', 15000000, 9750000, 'ABC Developers Pvt Ltd', 'Rajesh Kumar', 'XYZ Constructions'),
    ('22222222-2222-2222-2222-222222222222', 'Commercial Mall Construction', 'CM-2024', 'Pune, Maharashtra', 'active', 45, '2024-03-01', '2025-12-31', 25000000, 11250000, 'Metro Properties', 'Priya Sharma', 'Modern Builders'),
    ('33333333-3333-3333-3333-333333333333', 'Highway Bridge Project', 'HB-2024', 'Nashik, Maharashtra', 'active', 30, '2024-04-10', '2026-03-31', 50000000, 15000000, 'State Highway Authority', 'Amit Patel', 'Infrastructure Corp'),
    ('44444444-4444-4444-4444-444444444444', 'School Building Renovation', 'SB-2024', 'Nagpur, Maharashtra', 'completed', 100, '2023-09-01', '2024-08-31', 5000000, 4850000, 'Municipal Corporation', 'Sneha Desai', 'Local Builders');

-- Insert Tasks
INSERT INTO tasks (project_id, title, description, status, priority, assigned_to, start_date, end_date, progress) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Foundation Work', 'Complete foundation and basement work', 'completed', 'high', 'Rajesh Kumar', '2024-01-15', '2024-03-30', 100),
    ('11111111-1111-1111-1111-111111111111', 'Structural Work - Floor 1-5', 'RCC column and beam work for floors 1-5', 'in-progress', 'high', 'Rajesh Kumar', '2024-04-01', '2024-08-31', 75),
    ('11111111-1111-1111-1111-111111111111', 'Electrical Wiring', 'Internal electrical wiring and conduit work', 'pending', 'medium', 'Electrical Contractor', '2024-09-01', '2024-11-30', 0),
    ('22222222-2222-2222-2222-222222222222', 'Site Preparation', 'Land leveling and excavation', 'completed', 'high', 'Priya Sharma', '2024-03-01', '2024-04-15', 100),
    ('22222222-2222-2222-2222-222222222222', 'Foundation & Basement', 'Two-level basement construction', 'in-progress', 'high', 'Priya Sharma', '2024-04-16', '2024-09-30', 60);

-- Insert Material Requests
INSERT INTO material_requests (project_id, project_name, requested_by, request_date, required_by, items, estimated_cost, status, remarks, approved_by, approval_date) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Residential Complex - Tower A', 'Rajesh Kumar', '2024-12-18', '2024-12-20', 
     '[{"name": "Portland Cement", "quantity": 100, "unit": "bags", "urgency": "high"}, {"name": "TMT Steel Bars 12mm", "quantity": 5, "unit": "tons", "urgency": "high"}, {"name": "River Sand", "quantity": 20, "unit": "cubic meters", "urgency": "medium"}]',
     250000, 'pending', 'Required for 4th floor construction', NULL, NULL),
    ('22222222-2222-2222-2222-222222222222', 'Commercial Mall Construction', 'Priya Sharma', '2024-12-17', '2024-12-19',
     '[{"name": "Waterproofing Membrane", "quantity": 200, "unit": "sq meters", "urgency": "high"}, {"name": "Plywood 18mm", "quantity": 50, "unit": "sheets", "urgency": "medium"}]',
     180000, 'approved', 'Basement work in progress', 'Manager Name', '2024-12-17'),
    ('11111111-1111-1111-1111-111111111111', 'Residential Complex - Tower A', 'Rajesh Kumar', '2024-12-16', '2024-12-25',
     '[{"name": "Bricks", "quantity": 10000, "unit": "pieces", "urgency": "low"}, {"name": "White Cement", "quantity": 20, "unit": "bags", "urgency": "low"}]',
     85000, 'rejected', 'Over budget for this month', 'Manager Name', '2024-12-17');

-- Insert Attendance
INSERT INTO attendance (user_id, user_name, role, project_id, check_in, check_out, location, work_hours, status) VALUES
    ('user-1', 'Rajesh Kumar', 'Site Engineer', '11111111-1111-1111-1111-111111111111', '2024-12-18T08:30:00Z', '2024-12-18T18:00:00Z', '{"lat": 19.0760, "lon": 72.8777}', 9.5, 'present'),
    ('user-2', 'Priya Sharma', 'Site Engineer', '22222222-2222-2222-2222-222222222222', '2024-12-18T08:15:00Z', NULL, '{"lat": 18.5204, "lon": 73.8567}', 0, 'checked-in'),
    ('user-3', 'Amit Patel', 'Site Engineer', '33333333-3333-3333-3333-333333333333', '2024-12-18T09:00:00Z', NULL, '{"lat": 19.9975, "lon": 73.7898}', 0, 'checked-in');

-- Insert DPRs
INSERT INTO dprs (project_id, project_name, date, submitted_by, work_description, quantity, labor_count, materials, photos, weather, location, remarks, status) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Residential Complex - Tower A', '2024-12-18', 'Rajesh Kumar', 'Completed RCC work for 3rd floor beams and columns', '150 cubic meters', 25, '["Cement - 50 bags", "Steel - 2 tons", "Aggregates - 10 tons"]', '{"photo1.jpg", "photo2.jpg"}', 'Sunny', '{"lat": 19.0760, "lon": 72.8777}', 'Work progressing as per schedule', 'submitted'),
    ('22222222-2222-2222-2222-222222222222', 'Commercial Mall Construction', '2024-12-18', 'Priya Sharma', 'Basement waterproofing work completed', '500 sq meters', 15, '["Waterproofing chemical - 200 liters", "Cement slurry"]', '{"photo3.jpg"}', 'Partly Cloudy', '{"lat": 18.5204, "lon": 73.8567}', 'Quality check passed', 'approved');

-- Insert Invoices
INSERT INTO invoices (invoice_number, project_id, project_name, client_name, issue_date, due_date, items, subtotal, gst, total, status, paid_date) VALUES
    ('INV-2024-001', '11111111-1111-1111-1111-111111111111', 'Residential Complex - Tower A', 'ABC Developers Pvt Ltd', '2024-11-30', '2024-12-15',
     '[{"description": "Foundation Work", "quantity": 1, "unit": "LS", "rate": 2000000, "amount": 2000000}, {"description": "Structural Work - Floor 1-3", "quantity": 1, "unit": "LS", "rate": 3500000, "amount": 3500000}]',
     5500000, 990000, 6490000, 'paid', '2024-12-10'),
    ('INV-2024-002', '22222222-2222-2222-2222-222222222222', 'Commercial Mall Construction', 'Metro Properties', '2024-12-01', '2024-12-20',
     '[{"description": "Site Preparation", "quantity": 1, "unit": "LS", "rate": 1500000, "amount": 1500000}, {"description": "Basement Excavation", "quantity": 1, "unit": "LS", "rate": 2000000, "amount": 2000000}]',
     3500000, 630000, 4130000, 'pending', NULL);
