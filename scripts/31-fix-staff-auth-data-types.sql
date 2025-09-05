-- Fix staff authentication function data types
-- This resolves the VARCHAR vs TEXT type mismatch

-- Drop the existing function
DROP FUNCTION IF EXISTS authenticate_staff(text, text);

-- Create the function with correct data types matching the database schema
CREATE OR REPLACE FUNCTION authenticate_staff(email_input text, password_input text)
RETURNS TABLE(
    user_id uuid,
    email character varying(255),
    first_name character varying(100),
    last_name character varying(100),
    role character varying(50),
    restaurant_id uuid,
    is_active boolean,
    restaurant_name character varying(255)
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

    -- Return user data with correct types
    RETURN QUERY
    SELECT 
        user_record.id::uuid,
        user_record.email::character varying(255),
        user_record.first_name::character varying(100),
        user_record.last_name::character varying(100),
        user_record.role::character varying(50),
        user_record.restaurant_id::uuid,
        user_record.is_active::boolean,
        user_record.restaurant_name::character varying(255);
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION authenticate_staff(text, text) TO anon, authenticated;

COMMIT;
