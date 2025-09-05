-- Fix staff password hashing and authentication
-- This script adds proper password hashing for staff members in the users table

-- Install pgcrypto extension if not already installed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Function to hash passwords using bcrypt
CREATE OR REPLACE FUNCTION hash_password(password TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN crypt(password, gen_salt('bf'));
END;
$$ LANGUAGE plpgsql;

-- Function to verify passwords
CREATE OR REPLACE FUNCTION verify_password(password TEXT, hash TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN hash = crypt(password, hash);
END;
$$ LANGUAGE plpgsql;

-- Update existing staff passwords to be hashed (if they are plain text)
-- This will hash any passwords that don't start with '$2' (bcrypt prefix)
UPDATE users 
SET password_hash = hash_password(password_hash)
WHERE role IN ('waiter', 'chef') 
AND password_hash IS NOT NULL 
AND password_hash NOT LIKE '$2%';

-- Create a secure function for staff authentication
CREATE OR REPLACE FUNCTION authenticate_staff(email_input TEXT, password_input TEXT)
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
DECLARE
    user_record RECORD;
BEGIN
    -- Get user record with restaurant info
    SELECT u.*, r.name as restaurant_name
    INTO user_record
    FROM users u
    LEFT JOIN restaurants r ON u.restaurant_id = r.id
    WHERE u.email = email_input
    AND u.role IN ('waiter', 'chef');

    -- Check if user exists
    IF NOT FOUND THEN
        RETURN;
    END IF;

    -- Check if account is locked
    IF user_record.locked_until IS NOT NULL AND user_record.locked_until > NOW() THEN
        RETURN;
    END IF;

    -- Check if user is active
    IF NOT user_record.is_active THEN
        RETURN;
    END IF;

    -- Verify password
    IF NOT verify_password(password_input, user_record.password_hash) THEN
        -- Increment login attempts
        UPDATE users 
        SET login_attempts = COALESCE(login_attempts, 0) + 1,
            locked_until = CASE 
                WHEN COALESCE(login_attempts, 0) + 1 >= 5 
                THEN NOW() + INTERVAL '30 minutes'
                ELSE locked_until
            END
        WHERE id = user_record.id;
        RETURN;
    END IF;

    -- Successful login - reset attempts and update last login
    UPDATE users 
    SET login_attempts = 0,
        locked_until = NULL,
        last_login_at = NOW()
    WHERE id = user_record.id;

    -- Return user data
    RETURN QUERY
    SELECT 
        user_record.id,
        user_record.email,
        user_record.first_name,
        user_record.last_name,
        user_record.role,
        user_record.restaurant_id,
        user_record.is_active,
        user_record.restaurant_name;
END;
$$;

-- Grant execute permission on the functions
GRANT EXECUTE ON FUNCTION hash_password TO authenticated;
GRANT EXECUTE ON FUNCTION verify_password TO authenticated;
GRANT EXECUTE ON FUNCTION authenticate_staff TO anon, authenticated;

COMMIT;
