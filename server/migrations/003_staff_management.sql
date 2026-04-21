-- Migration: 003_staff_management
-- Roles, PIN Auth, and Shift Tracking

-- 1. Alter Users Table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS pin_hash VARCHAR(255);

-- Drop the old constraint
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- Update existing data: map 'owner' -> 'admin'
UPDATE users SET role = 'admin' WHERE role = 'owner';

-- Apply new constraint
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'manager', 'cashier'));


-- 2. Create Shifts Table
CREATE TABLE shifts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_time      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time        TIMESTAMPTZ,
    starting_cash   DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    ending_cash     DECIMAL(12,2),
    status          VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shifts_user ON shifts(user_id);
CREATE INDEX idx_shifts_status ON shifts(status);

-- 3. Add shift_id to transactions (optional tracking explicit till usage)
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS shift_id UUID REFERENCES shifts(id) ON DELETE SET NULL;

CREATE TRIGGER update_shifts_updated_at
    BEFORE UPDATE ON shifts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
