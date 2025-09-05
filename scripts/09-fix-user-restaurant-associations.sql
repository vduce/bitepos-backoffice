-- Fix user-restaurant associations after multi-tenant migration
-- This script ensures all users have proper restaurant associations

-- First, let's check what we have
SELECT 
    'Before fix' as status,
    COUNT(*) as total_users,
    COUNT(restaurant_id) as users_with_restaurant,
    COUNT(*) - COUNT(restaurant_id) as users_without_restaurant
FROM users;

-- For users without restaurant_id, we need to either:
-- 1. Create a restaurant for them, or 
-- 2. Associate them with an existing restaurant

-- Let's handle users without restaurant_id
DO $$
DECLARE
    user_record RECORD;
    new_restaurant_id UUID;
    base_subdomain TEXT;
    final_subdomain TEXT;
    counter INTEGER;
BEGIN
    -- Loop through users without restaurant_id
    FOR user_record IN 
        SELECT id, email, first_name, last_name, phone 
        FROM users 
        WHERE restaurant_id IS NULL 
    LOOP
        -- Generate subdomain from email
        base_subdomain := LOWER(REGEXP_REPLACE(
            SPLIT_PART(user_record.email, '@', 1), 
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
            phone,
            subdomain,
            subscription_plan,
            subscription_status,
            is_active,
            plan_limits,
            billing_email,
            primary_color,
            secondary_color,
            country
        ) VALUES (
            COALESCE(user_record.first_name || ' ' || user_record.last_name, 'My Restaurant'),
            user_record.email,
            user_record.phone,
            final_subdomain,
            'free',
            'active',
            true,
            '{"menu_items": 50, "staff_members": 3, "tables": 10, "orders_per_month": 100}',
            user_record.email,
            '#3B82F6',
            '#10B981',
            'US'
        ) RETURNING id INTO new_restaurant_id;
        
        -- Update user with restaurant_id
        UPDATE users 
        SET restaurant_id = new_restaurant_id,
            role = 'restaurant_owner'
        WHERE id = user_record.id;
        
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
        
        RAISE NOTICE 'Created restaurant % for user %', final_subdomain, user_record.email;
    END LOOP;
END $$;

-- Verify the fix
SELECT 
    'After fix' as status,
    COUNT(*) as total_users,
    COUNT(restaurant_id) as users_with_restaurant,
    COUNT(*) - COUNT(restaurant_id) as users_without_restaurant
FROM users;

-- Show restaurant-user associations
SELECT 
    r.name as restaurant_name,
    r.subdomain,
    r.subscription_plan,
    COUNT(u.id) as user_count,
    STRING_AGG(u.email, ', ') as user_emails
FROM restaurants r
LEFT JOIN users u ON r.id = u.restaurant_id
GROUP BY r.id, r.name, r.subdomain, r.subscription_plan
ORDER BY r.created_at;
