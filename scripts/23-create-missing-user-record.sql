-- Create missing user record for authenticated users
-- This ensures all auth users have corresponding records in the users table

DO $$
DECLARE
    auth_user_record RECORD;
    existing_user_record RECORD;
BEGIN
    -- Loop through auth users that don't have custom user records
    FOR auth_user_record IN 
        SELECT au.id, au.email, au.raw_user_meta_data, au.created_at
        FROM auth.users au
        LEFT JOIN users u ON u.id = au.id
        WHERE u.id IS NULL
        AND au.email IS NOT NULL
    LOOP
        RAISE NOTICE 'Creating user record for: % (ID: %)', auth_user_record.email, auth_user_record.id;
        
        -- Insert the missing user record
        INSERT INTO users (
            id,
            email,
            first_name,
            last_name,
            phone,
            role,
            is_active,
            email_verified,
            setup_completed,
            restaurant_id,
            password_hash,
            created_at,
            updated_at
        ) VALUES (
            auth_user_record.id,
            auth_user_record.email,
            COALESCE((auth_user_record.raw_user_meta_data->>'first_name')::text, ''),
            COALESCE((auth_user_record.raw_user_meta_data->>'last_name')::text, ''),
            COALESCE((auth_user_record.raw_user_meta_data->>'phone')::text, ''),
            'restaurant_owner',
            true,
            true,
            false,
            NULL,
            NULL,
            auth_user_record.created_at,
            NOW()
        );
        
        RAISE NOTICE 'Created user record for: %', auth_user_record.email;
    END LOOP;
    
    -- Report summary
    RAISE NOTICE 'User record creation completed';
END $$;
