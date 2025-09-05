-- Verify and update email for user chintanp@gmail.com
-- This script ensures the user exists and is properly verified

DO $$
DECLARE
    auth_user_id UUID;
    custom_user_record RECORD;
BEGIN
    -- Get the auth user ID for chintanp@gmail.com
    SELECT id INTO auth_user_id 
    FROM auth.users 
    WHERE email = 'chintanp@gmail.com';
    
    IF auth_user_id IS NOT NULL THEN
        RAISE NOTICE 'Found auth user with ID: %', auth_user_id;
        
        -- Check if custom user record exists
        SELECT * INTO custom_user_record 
        FROM users 
        WHERE id = auth_user_id;
        
        IF custom_user_record.id IS NOT NULL THEN
            RAISE NOTICE 'Custom user record exists for: %', custom_user_record.email;
            
            -- Update email verification status
            UPDATE users 
            SET 
                email_verified = true,
                is_active = true,
                updated_at = NOW()
            WHERE id = auth_user_id;
            
            RAISE NOTICE 'Updated user verification status';
        ELSE
            RAISE NOTICE 'No custom user record found, will be created on login';
        END IF;
        
        -- Update auth.users email verification
        UPDATE auth.users 
        SET 
            email_confirmed_at = NOW(),
            updated_at = NOW()
        WHERE id = auth_user_id;
        
        RAISE NOTICE 'Updated auth user email confirmation';
    ELSE
        RAISE NOTICE 'No auth user found for chintanp@gmail.com';
    END IF;
END $$;

-- Verify the updates
SELECT 
  au.id as auth_id,
  au.email as auth_email,
  au.email_confirmed_at,
  u.id as user_id,
  u.email as user_email,
  u.email_verified,
  u.setup_completed,
  u.restaurant_id
FROM auth.users au
LEFT JOIN users u ON au.id = u.id
WHERE au.email = 'chintanp@gmail.com';
