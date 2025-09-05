-- Sync existing auth users to custom users table
-- This script finds users in auth.users that don't exist in the users table
-- and creates restaurant and user records for them

DO $$
DECLARE
    auth_user RECORD;
    new_restaurant_id UUID;
    base_subdomain TEXT;
    final_subdomain TEXT;
    counter INTEGER;
BEGIN
    -- Loop through auth users that don't have corresponding user records
    FOR auth_user IN 
        SELECT au.id, au.email, au.created_at
        FROM auth.users au
        LEFT JOIN public.users u ON au.id = u.auth_user_id
        WHERE u.id IS NULL
        AND au.email IS NOT NULL
    LOOP
        RAISE NOTICE 'Processing auth user: %', auth_user.email;
        
        -- Generate base subdomain from email
        base_subdomain := LOWER(SPLIT_PART(auth_user.email, '@', 1));
        base_subdomain := REGEXP_REPLACE(base_subdomain, '[^a-z0-9]', '', 'g');
        base_subdomain := SUBSTRING(base_subdomain FROM 1 FOR 20);
        
        -- Ensure subdomain is unique
        final_subdomain := base_subdomain;
        counter := 1;
        
        WHILE EXISTS (SELECT 1 FROM restaurants WHERE subdomain = final_subdomain) LOOP
            final_subdomain := base_subdomain || counter::TEXT;
            counter := counter + 1;
        END LOOP;
        
        -- Create restaurant record
        INSERT INTO restaurants (
            name,
            email,
            subdomain,
            country,
            subscription_plan,
            subscription_status,
            primary_color,
            secondary_color,
            is_active,
            plan_limits,
            created_at,
            updated_at
        ) VALUES (
            COALESCE(SPLIT_PART(auth_user.email, '@', 1), 'Restaurant'),
            auth_user.email,
            final_subdomain,
            'US',
            'free',
            'active',
            '#FF5722',
            '#FF8A65',
            true,
            '{"menu_items": 50, "staff_members": 3, "tables": 10, "orders_per_month": 100, "storage_mb": 100}'::jsonb,
            auth_user.created_at,
            NOW()
        ) RETURNING id INTO new_restaurant_id;
        
        -- Create user record
        INSERT INTO users (
            restaurant_id,
            auth_user_id,
            email,
            first_name,
            last_name,
            role,
            is_active,
            email_verified,
            created_at,
            updated_at
        ) VALUES (
            new_restaurant_id,
            auth_user.id,
            auth_user.email,
            NULL,
            NULL,
            'restaurant_owner',
            true,
            true,
            auth_user.created_at,
            NOW()
        );
        
        -- Create default menu categories
        INSERT INTO menu_categories (restaurant_id, name, category_type, display_order, is_active, created_at, updated_at) VALUES
            (new_restaurant_id, 'Appetizers', 'food', 1, true, NOW(), NOW()),
            (new_restaurant_id, 'Main Courses', 'food', 2, true, NOW(), NOW()),
            (new_restaurant_id, 'Desserts', 'food', 3, true, NOW(), NOW()),
            (new_restaurant_id, 'Beverages', 'drink', 4, true, NOW(), NOW());
        
        -- Create default tables
        INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity, is_active, created_at, updated_at) VALUES
            (new_restaurant_id, '1', 'Table 1', 4, true, NOW(), NOW()),
            (new_restaurant_id, '2', 'Table 2', 4, true, NOW(), NOW()),
            (new_restaurant_id, '3', 'Table 3', 6, true, NOW(), NOW()),
            (new_restaurant_id, '4', 'Table 4', 2, true, NOW(), NOW());
        
        RAISE NOTICE 'Created restaurant % and user for %', final_subdomain, auth_user.email;
    END LOOP;
    
    RAISE NOTICE 'User sync completed successfully';
END $$;

-- Verify the sync worked
SELECT 
    COUNT(*) as total_auth_users,
    (SELECT COUNT(*) FROM users) as total_custom_users,
    (SELECT COUNT(*) FROM restaurants) as total_restaurants
FROM auth.users;
