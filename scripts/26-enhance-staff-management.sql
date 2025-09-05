-- Enhanced Staff Management System
-- This script adds necessary fields and policies for staff authentication

-- Add new columns to users table if they don't exist
DO $$ 
BEGIN
    -- Add password_hash column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_hash') THEN
        ALTER TABLE users ADD COLUMN password_hash TEXT;
    END IF;
    
    -- Add last_login_at column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'last_login_at') THEN
        ALTER TABLE users ADD COLUMN last_login_at TIMESTAMPTZ;
    END IF;
    
    -- Add login_attempts column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'login_attempts') THEN
        ALTER TABLE users ADD COLUMN login_attempts INTEGER DEFAULT 0;
    END IF;
    
    -- Add locked_until column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'locked_until') THEN
        ALTER TABLE users ADD COLUMN locked_until TIMESTAMPTZ;
    END IF;
END $$;

-- Make password_hash nullable (for existing users)
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

-- Create index for faster staff lookups
CREATE INDEX IF NOT EXISTS idx_users_email_role ON users(email, role) WHERE role IN ('waiter', 'chef');
CREATE INDEX IF NOT EXISTS idx_users_restaurant_role ON users(restaurant_id, role) WHERE role IN ('waiter', 'chef');

-- Enhanced RLS policies for staff access

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Staff can view menu items" ON menu_items;
DROP POLICY IF EXISTS "Staff can view categories" ON categories;

-- Staff can view menu items from their restaurant
CREATE POLICY "Staff can view menu items" ON menu_items
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid()::text 
            AND users.restaurant_id = menu_items.restaurant_id
            AND users.role IN ('waiter', 'chef')
            AND users.is_active = true
        )
    );

-- Staff can view categories from their restaurant
CREATE POLICY "Staff can view categories" ON categories
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid()::text 
            AND users.restaurant_id = categories.restaurant_id
            AND users.role IN ('waiter', 'chef')
            AND users.is_active = true
        )
    );

-- Update users table policies for staff management
DROP POLICY IF EXISTS "Restaurant owners can manage their staff" ON users;

CREATE POLICY "Restaurant owners can manage their staff" ON users
    FOR ALL
    USING (
        -- Restaurant owners can manage staff in their restaurant
        (
            EXISTS (
                SELECT 1 FROM users owner
                WHERE owner.id = auth.uid()::text
                AND owner.role = 'restaurant_owner'
                AND owner.restaurant_id = users.restaurant_id
            )
        )
        OR
        -- Users can view their own record
        (users.id = auth.uid()::text)
    );

-- Create a function to validate staff login
CREATE OR REPLACE FUNCTION validate_staff_login(email_input TEXT, password_input TEXT)
RETURNS TABLE(
    user_id TEXT,
    email TEXT,
    first_name TEXT,
    last_name TEXT,
    role TEXT,
    restaurant_id TEXT,
    is_active BOOLEAN,
    restaurant_name TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id,
        u.email,
        u.first_name,
        u.last_name,
        u.role,
        u.restaurant_id,
        u.is_active,
        r.name as restaurant_name
    FROM users u
    JOIN restaurants r ON u.restaurant_id = r.id
    WHERE u.email = email_input
    AND u.password_hash = password_input -- In production, use proper password hashing
    AND u.role IN ('waiter', 'chef')
    AND u.is_active = true
    AND (u.locked_until IS NULL OR u.locked_until < NOW());
END;
$$;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION validate_staff_login TO anon, authenticated;

COMMIT;
