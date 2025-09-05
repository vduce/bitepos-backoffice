-- Sync Supabase Auth users with our custom users table
-- This script ensures all auth.users have corresponding records in our users table

-- First, let's see what we have in auth.users vs our users table
SELECT 
    'Auth users vs Custom users comparison' as info,
    (SELECT COUNT(*) FROM auth.users) as auth_users_count,
    (SELECT COUNT(*) FROM users) as custom_users_count;

-- Check for auth users that don't exist in our users table
SELECT 
    'Auth users missing from custom users table' as info,
    au.email,
    au.created_at as auth_created_at,
    au.email_confirmed_at
FROM auth.users au
LEFT JOIN users u ON au.email = u.email
WHERE u.email IS NULL;

-- Create missing user records for existing auth users
DO $$
DECLARE
    auth_user_record RECORD;
    new_restaurant_id UUID;
    base_subdomain TEXT;
    final_subdomain TEXT;
    counter INTEGER;
    user_name TEXT;
BEGIN
    -- Loop through auth users that don't have corresponding user records
    FOR auth_user_record IN 
        SELECT au.id as auth_id, au.email, au.created_at, au.email_confirmed_at,
               au.raw_user_meta_data
        FROM auth.users au
        LEFT JOIN users u ON au.email = u.email
        WHERE u.email IS NULL
    LOOP
        RAISE NOTICE 'Processing auth user: %', auth_user_record.email;
        
        -- Extract name from metadata if available
        user_name := COALESCE(
            auth_user_record.raw_user_meta_data->>'full_name',
            auth_user_record.raw_user_meta_data->>'name',
            SPLIT_PART(auth_user_record.email, '@', 1)
        );
        
        -- Generate subdomain from email
        base_subdomain := LOWER(REGEXP_REPLACE(
            SPLIT_PART(auth_user_record.email, '@', 1), 
            '[^a-zA-Z0-9]', '', 'g'
        ));
        
        -- Ensure it's not empty and has minimum length
        IF base_subdomain = '' OR base_subdomain IS NULL OR LENGTH(base_subdomain) < 3 THEN
            base_subdomain := 'restaurant' || EXTRACT(EPOCH FROM NOW())::INTEGER;
        END IF;
        
        -- Make subdomain unique
        final_subdomain := base_subdomain;
        counter := 1;
        
        WHILE EXISTS (SELECT 1 FROM restaurants WHERE subdomain = final_subdomain) LOOP
            final_subdomain := base_subdomain || counter::text;
            counter := counter + 1;
        END LOOP;
        
        -- Create restaurant for this user
        INSERT INTO restaurants (
            name,
            email,
            subdomain,
            subscription_plan,
            subscription_status,
            is_active,
            plan_limits,
            billing_email,
            primary_color,
            secondary_color,
            country,
            created_at
        ) VALUES (
            user_name || '''s Restaurant',
            auth_user_record.email,
            final_subdomain,
            'free',
            'active',
            true,
            '{"menu_items": 50, "staff_members": 3, "tables": 10, "orders_per_month": 100}',
            auth_user_record.email,
            '#3B82F6',
            '#10B981',
            'US',
            auth_user_record.created_at
        ) RETURNING id INTO new_restaurant_id;
        
        -- Create user record
        INSERT INTO users (
            restaurant_id,
            email,
            first_name,
            last_name,
            role,
            is_active,
            email_verified,
            password_hash,
            created_at
        ) VALUES (
            new_restaurant_id,
            auth_user_record.email,
            SPLIT_PART(user_name, ' ', 1),
            CASE 
                WHEN POSITION(' ' IN user_name) > 0 
                THEN SUBSTRING(user_name FROM POSITION(' ' IN user_name) + 1)
                ELSE ''
            END,
            'restaurant_owner',
            true,
            CASE 
                WHEN auth_user_record.email_confirmed_at IS NOT NULL THEN true 
                ELSE false 
            END,
            'handled_by_supabase_auth',
            auth_user_record.created_at
        );
        
        -- Create default menu categories
        INSERT INTO menu_categories (restaurant_id, name, name_en, category_type, display_order, is_active) VALUES
        (new_restaurant_id, 'Appetizers', 'Appetizers', 'vorspeisen', 1, true),
        (new_restaurant_id, 'Main Courses', 'Main Courses', 'hauptspeisen', 2, true),
        (new_restaurant_id, 'Desserts', 'Desserts', 'nachspeisen', 3, true),
        (new_restaurant_id, 'Beverages', 'Beverages', 'getraenke', 4, true);
        
        -- Create default tables
        INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity, is_active) VALUES
        (new_restaurant_id, '1', 'Table 1', 4, true),
        (new_restaurant_id, '2', 'Table 2', 2, true),
        (new_restaurant_id, '3', 'Table 3', 6, true);
        
        RAISE NOTICE 'Created restaurant % and user record for %', final_subdomain, auth_user_record.email;
    END LOOP;
END $$;

-- Verify the sync
SELECT 
    'After sync verification' as info,
    (SELECT COUNT(*) FROM auth.users) as auth_users_count,
    (SELECT COUNT(*) FROM users) as custom_users_count,
    (SELECT COUNT(*) FROM restaurants) as restaurants_count;

-- Show the synced data
SELECT 
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.email_verified,
    r.name as restaurant_name,
    r.subdomain,
    r.subscription_plan
FROM users u
JOIN restaurants r ON u.restaurant_id = r.id
ORDER BY u.created_at;

-- Check for any remaining auth users without custom user records
SELECT 
    'Remaining unsynced auth users' as info,
    COUNT(*) as count
FROM auth.users au
LEFT JOIN users u ON au.email = u.email
WHERE u.email IS NULL;
