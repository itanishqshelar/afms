-- Create permit_requests table for OTP Permit-to-Work feature
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS permit_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    requester_id TEXT NOT NULL,
    requester_name TEXT NOT NULL,
    project_id UUID REFERENCES projects(id),
    hazard_type TEXT NOT NULL,
    description TEXT,
    location TEXT,
    otp_code TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
    approved_by TEXT,
    approved_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_permit_requests_requester ON permit_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_permit_requests_status ON permit_requests(status);
CREATE INDEX IF NOT EXISTS idx_permit_requests_otp ON permit_requests(otp_code);

-- Enable Row Level Security
ALTER TABLE permit_requests ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read permit requests
CREATE POLICY "Allow read access for authenticated users" ON permit_requests
    FOR SELECT USING (true);

-- Allow all authenticated users to insert permit requests
CREATE POLICY "Allow insert access for authenticated users" ON permit_requests
    FOR INSERT WITH CHECK (true);

-- Allow all authenticated users to update permit requests
CREATE POLICY "Allow update access for authenticated users" ON permit_requests
    FOR UPDATE USING (true);

-- Grant permissions
GRANT ALL ON permit_requests TO authenticated;
GRANT ALL ON permit_requests TO anon;
