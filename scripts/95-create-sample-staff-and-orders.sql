-- Create sample staff members and orders for testing

-- First, let's create some staff members if they don't exist
-- We'll use the restaurant_id from existing restaurants

DO $$
DECLARE
    restaurant_uuid UUID;
    staff_waiter_id UUID;
    staff_chef_id UUID;
    menu_item_1 UUID;
    menu_item_2 UUID;
    order_1_id UUID;
    order_2_id UUID;
BEGIN
    -- Get the first restaurant
    SELECT id INTO restaurant_uuid FROM restaurants LIMIT 1;
    
    IF restaurant_uuid IS NULL THEN
        RAISE NOTICE 'No restaurants found. Please create a restaurant first.';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Using restaurant ID: %', restaurant_uuid;
    
    -- Create a waiter staff member
    INSERT INTO users (
        id,
        email,
        first_name,
        last_name,
        role,
        restaurant_id,
        is_active,
        email_verified,
        password_hash,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        'waiter@test.com',
        'John',
        'Waiter',
        'waiter'::user_role,
        restaurant_uuid,
        true,
        true,
        '$2a$10$dummy.hash.for.testing.purposes.only',
        NOW(),
        NOW()
    ) ON CONFLICT (email) DO UPDATE SET
        role = 'waiter'::user_role,
        restaurant_id = restaurant_uuid,
        is_active = true,
        email_verified = true,
        updated_at = NOW()
    RETURNING id INTO staff_waiter_id;
    
    -- Create a chef staff member
    INSERT INTO users (
        id,
        email,
        first_name,
        last_name,
        role,
        restaurant_id,
        is_active,
        email_verified,
        password_hash,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        'chef@test.com',
        'Jane',
        'Chef',
        'chef'::user_role,
        restaurant_uuid,
        true,
        true,
        '$2a$10$dummy.hash.for.testing.purposes.only',
        NOW(),
        NOW()
    ) ON CONFLICT (email) DO UPDATE SET
        role = 'chef'::user_role,
        restaurant_id = restaurant_uuid,
        is_active = true,
        email_verified = true,
        updated_at = NOW()
    RETURNING id INTO staff_chef_id;
    
    -- Get some menu items
    SELECT id INTO menu_item_1 FROM menu_items WHERE restaurant_id = restaurant_uuid AND is_available = true LIMIT 1;
    SELECT id INTO menu_item_2 FROM menu_items WHERE restaurant_id = restaurant_uuid AND is_available = true OFFSET 1 LIMIT 1;
    
    IF menu_item_1 IS NULL THEN
        RAISE NOTICE 'No menu items found. Creating sample menu items.';
        
        -- Create a sample category first
        INSERT INTO menu_categories (
            id,
            restaurant_id,
            name,
            description,
            display_order,
            is_active,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            restaurant_uuid,
            'Main Dishes',
            'Our delicious main courses',
            1,
            true,
            NOW(),
            NOW()
        ) ON CONFLICT DO NOTHING;
        
        -- Create sample menu items
        INSERT INTO menu_items (
            id,
            restaurant_id,
            category_id,
            name,
            description,
            price,
            is_available,
            prep_time_minutes,
            is_vegetarian,
            is_vegan,
            is_gluten_free,
            is_non_veg,
            vat_rate,
            created_at,
            updated_at
        ) VALUES 
        (
            gen_random_uuid(),
            restaurant_uuid,
            (SELECT id FROM menu_categories WHERE restaurant_id = restaurant_uuid LIMIT 1),
            'Margherita Pizza',
            'Classic pizza with tomato sauce and mozzarella',
            12.50,
            true,
            15,
            true,
            false,
            false,
            false,
            0.19,
            NOW(),
            NOW()
        ),
        (
            gen_random_uuid(),
            restaurant_uuid,
            (SELECT id FROM menu_categories WHERE restaurant_id = restaurant_uuid LIMIT 1),
            'Chicken Burger',
            'Grilled chicken burger with fries',
            15.00,
            true,
            20,
            false,
            false,
            false,
            true,
            0.19,
            NOW(),
            NOW()
        ) ON CONFLICT DO NOTHING;
        
        -- Get the menu items we just created
        SELECT id INTO menu_item_1 FROM menu_items WHERE restaurant_id = restaurant_uuid LIMIT 1;
        SELECT id INTO menu_item_2 FROM menu_items WHERE restaurant_id = restaurant_uuid OFFSET 1 LIMIT 1;
    END IF;
    
    -- Create sample orders with different statuses
    INSERT INTO orders (
        id,
        restaurant_id,
        staff_id,
        table_number,
        customer_name,
        customer_phone,
        order_status,
        total_amount,
        payment_status,
        notes,
        created_at,
        updated_at
    ) VALUES 
    (
        gen_random_uuid(),
        restaurant_uuid,
        staff_waiter_id,
        '5',
        'John Smith',
        '+1234567890',
        'pending',
        27.50,
        'pending',
        'No onions please',
        NOW() - INTERVAL '30 minutes',
        NOW() - INTERVAL '30 minutes'
    ),
    (
        gen_random_uuid(),
        restaurant_uuid,
        staff_waiter_id,
        '3',
        'Jane Doe',
        '+0987654321',
        'preparing',
        15.00,
        'paid',
        NULL,
        NOW() - INTERVAL '15 minutes',
        NOW() - INTERVAL '10 minutes'
    ),
    (
        gen_random_uuid(),
        restaurant_uuid,
        staff_chef_id,
        '7',
        'Bob Johnson',
        '+1122334455',
        'ready',
        12.50,
        'paid',
        'Extra cheese',
        NOW() - INTERVAL '45 minutes',
        NOW() - INTERVAL '5 minutes'
    ) ON CONFLICT DO NOTHING;
    
    -- Get the order IDs
    SELECT id INTO order_1_id FROM orders WHERE restaurant_id = restaurant_uuid AND customer_name = 'John Smith' LIMIT 1;
    SELECT id INTO order_2_id FROM orders WHERE restaurant_id = restaurant_uuid AND customer_name = 'Jane Doe' LIMIT 1;
    
    -- Create order items
    IF order_1_id IS NOT NULL AND menu_item_1 IS NOT NULL AND menu_item_2 IS NOT NULL THEN
        INSERT INTO order_items (
            id,
            order_id,
            menu_item_id,
            quantity,
            unit_price,
            total_price,
            special_instructions,
            created_at,
            updated_at
        ) VALUES 
        (
            gen_random_uuid(),
            order_1_id,
            menu_item_1,
            1,
            12.50,
            12.50,
            'No onions',
            NOW() - INTERVAL '30 minutes',
            NOW() - INTERVAL '30 minutes'
        ),
        (
            gen_random_uuid(),
            order_1_id,
            menu_item_2,
            1,
            15.00,
            15.00,
            NULL,
            NOW() - INTERVAL '30 minutes',
            NOW() - INTERVAL '30 minutes'
        ) ON CONFLICT DO NOTHING;
    END IF;
    
    IF order_2_id IS NOT NULL AND menu_item_2 IS NOT NULL THEN
        INSERT INTO order_items (
            id,
            order_id,
            menu_item_id,
            quantity,
            unit_price,
            total_price,
            special_instructions,
            created_at,
            updated_at
        ) VALUES 
        (
            gen_random_uuid(),
            order_2_id,
            menu_item_2,
            1,
            15.00,
            15.00,
            NULL,
            NOW() - INTERVAL '15 minutes',
            NOW() - INTERVAL '15 minutes'
        ) ON CONFLICT DO NOTHING;
    END IF;
    
    RAISE NOTICE 'Sample staff and orders created successfully!';
    RAISE NOTICE 'Waiter ID: %', staff_waiter_id;
    RAISE NOTICE 'Chef ID: %', staff_chef_id;
    
END $$;

-- Show what we created
SELECT 'Created Staff Members:' as info;
SELECT 
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active
FROM users 
WHERE email IN ('waiter@test.com', 'chef@test.com');

SELECT 'Created Orders:' as info;
SELECT 
    o.id,
    o.customer_name,
    o.order_status,
    o.total_amount,
    o.table_number,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.customer_name IN ('John Smith', 'Jane Doe', 'Bob Johnson')
GROUP BY o.id, o.customer_name, o.order_status, o.total_amount, o.table_number
ORDER BY o.created_at DESC;
