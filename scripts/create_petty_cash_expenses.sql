-- ============================================
-- PETTY CASH EXPENSES TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- Create petty_cash_expenses table
CREATE TABLE IF NOT EXISTS petty_cash_expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Worker/Site Engineer Information
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE,
    worker_name TEXT NOT NULL,
    worker_username TEXT NOT NULL,
    
    -- Project Information
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    project_name TEXT,
    
    -- Expense Details
    description TEXT NOT NULL,
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    category TEXT NOT NULL CHECK (category IN ('materials', 'labor', 'transport', 'food', 'tools', 'misc')),
    
    -- Geolocation Data
    location JSONB NOT NULL, -- {lat, lon, accuracy}
    
    -- Photo Evidence
    photo_url TEXT, -- Supabase storage URL
    photo_path TEXT, -- Storage path for reference
    
    -- Transaction Metadata
    transaction_id TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'rejected')),
    
    -- Timestamps
    expense_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_petty_cash_worker_id ON petty_cash_expenses(worker_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_project_id ON petty_cash_expenses(project_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_expense_date ON petty_cash_expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_petty_cash_status ON petty_cash_expenses(status);
CREATE INDEX IF NOT EXISTS idx_petty_cash_worker_username ON petty_cash_expenses(worker_username);

-- Enable Row Level Security
ALTER TABLE petty_cash_expenses ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (can be restricted later)
CREATE POLICY "Allow all access to petty_cash_expenses" 
    ON petty_cash_expenses 
    FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- ============================================
-- PETTY CASH WALLET BALANCES TABLE
-- Track wallet balance for each site engineer
-- ============================================

CREATE TABLE IF NOT EXISTS petty_cash_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Worker/Site Engineer Information
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE UNIQUE,
    worker_name TEXT NOT NULL,
    worker_username TEXT NOT NULL UNIQUE,
    
    -- Balance Information
    initial_balance NUMERIC(15, 2) DEFAULT 5000.00,
    current_balance NUMERIC(15, 2) DEFAULT 5000.00,
    total_spent NUMERIC(15, 2) DEFAULT 0.00,
    total_credited NUMERIC(15, 2) DEFAULT 5000.00,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_petty_cash_wallets_worker_id ON petty_cash_wallets(worker_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_wallets_username ON petty_cash_wallets(worker_username);

-- Enable Row Level Security
ALTER TABLE petty_cash_wallets ENABLE ROW LEVEL SECURITY;

-- Allow all access
CREATE POLICY "Allow all access to petty_cash_wallets" 
    ON petty_cash_wallets 
    FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- ============================================
-- SEED DATA: Initialize Ganesh's wallet
-- ============================================

-- First, get Ganesh's worker ID
DO $$
DECLARE
    ganesh_worker_id UUID;
BEGIN
    -- Get Ganesh's ID from workers table
    SELECT id INTO ganesh_worker_id FROM workers WHERE username = 'ganesh';
    
    -- Insert wallet for Ganesh if it doesn't exist
    IF ganesh_worker_id IS NOT NULL THEN
        INSERT INTO petty_cash_wallets (worker_id, worker_name, worker_username, initial_balance, current_balance, total_credited)
        VALUES (ganesh_worker_id, 'Ganesh Sharma', 'ganesh', 5000.00, 5000.00, 5000.00)
        ON CONFLICT (worker_username) DO NOTHING;
    END IF;
END $$;

-- ============================================
-- HELPER VIEWS
-- ============================================

-- View to see all expenses with worker and project details
CREATE OR REPLACE VIEW petty_cash_expenses_detailed AS
SELECT 
    e.id,
    e.transaction_id,
    e.worker_name,
    e.worker_username,
    e.project_name,
    e.description,
    e.amount,
    e.category,
    e.location,
    e.photo_url,
    e.status,
    e.expense_date,
    w.current_balance as worker_current_balance,
    w.total_spent as worker_total_spent
FROM petty_cash_expenses e
LEFT JOIN petty_cash_wallets w ON e.worker_username = w.worker_username
ORDER BY e.expense_date DESC;

-- ============================================
-- TRIGGER: Update wallet balance on new expense
-- ============================================

CREATE OR REPLACE FUNCTION update_wallet_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- Update wallet balance when new expense is added
    UPDATE petty_cash_wallets
    SET 
        current_balance = current_balance - NEW.amount,
        total_spent = total_spent + NEW.amount,
        updated_at = NOW()
    WHERE worker_username = NEW.worker_username;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_wallet_balance ON petty_cash_expenses;
CREATE TRIGGER trigger_update_wallet_balance
    AFTER INSERT ON petty_cash_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_wallet_balance();

-- ============================================
-- HELPER QUERIES
-- ============================================

-- View Ganesh's wallet
-- SELECT * FROM petty_cash_wallets WHERE worker_username = 'ganesh';

-- View all expenses for Ganesh
-- SELECT * FROM petty_cash_expenses WHERE worker_username = 'ganesh' ORDER BY expense_date DESC;

-- View detailed expenses
-- SELECT * FROM petty_cash_expenses_detailed WHERE worker_username = 'ganesh';
