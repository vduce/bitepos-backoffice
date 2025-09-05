-- Restore working staff authentication function
-- This fixes the broken staff login functionality

-- Drop the broken function
DROP FUNCTION IF EXISTS authenticate_staff(text, text);

-- Create the working function with correct parameter names and logic
CREATE OR REPLACE FUNCTION authenticate_staff(email_input text, password_input text)
RETURNS TABLE(
    user_id uuid,
    email text,
    first_name text,
    last_name text,
    role text,
    restaurant_id uuid,
    is_active boolean,
    restaurant_name text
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

    -- Verify password using crypt function
    IF user_record.password_hash IS NULL OR crypt(password_input, user_record.password_hash) != user_record.password_hash THEN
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

-- Grant execute permission
GRANT EXECUTE ON FUNCTION authenticate_staff(text, text) TO anon, authenticated;

COMMIT;
