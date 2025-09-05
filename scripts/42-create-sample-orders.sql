-- Create sample orders for testing
DO $$
DECLARE
    sample_restaurant_id UUID;
    sample_staff_id UUID;
    sample_menu_item_id UUID;
    order_id_1 UUID;
    order_id_2 UUID;
    order_id_3 UUID;
BEGIN
    -- Get a restaurant ID
    SELECT id INTO sample_restaurant_id FROM restaurants LIMIT 1;
    
    -- Get a staff member ID
    SELECT id INTO sample_staff_id FROM users WHERE role IN ('waiter', 'chef', 'restaurant_owner') LIMIT 1;
    
    -- Get a menu item ID
    SELECT id INTO sample_menu_item_id FROM menu_items LIMIT 1;
    
    -- Only proceed if we have the required data
    IF sample_restaurant_id IS NOT NULL AND sample_staff_id IS NOT NULL AND sample_menu_item_id IS NOT NULL THEN
        
        -- Create sample order 1 (completed)
        INSERT INTO orders (
            id,
            restaurant_id,
            staff_id,
            customer_name,
            customer_phone,
            order_status,
            payment_status,
            total_amount,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            sample_restaurant_id,
            sample_staff_id,
            'John Doe',
            '+1234567890',
            'completed',
            'paid',
            25.99,
            NOW() - INTERVAL '2 hours',
            NOW() - INTERVAL '1 hour'
        ) RETURNING id INTO order_id_1;
        
        -- Create order items for order 1
        INSERT INTO order_items (
            order_id,
            menu_item_id,
            quantity,
            unit_price,
            total_price
        ) VALUES (
            order_id_1,
            sample_menu_item_id,
            2,
            12.99,
            25.98
        );
        
        -- Create sample order 2 (active)
        INSERT INTO orders (
            id,
            restaurant_id,
            staff_id,
            customer_name,
            customer_phone,
            order_status,
            payment_status,
            total_amount,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            sample_restaurant_id,
            sample_staff_id,
            'Jane Smith',
            '+1234567891',
            'active',
            'pending',
            18.50,
            NOW() - INTERVAL '30 minutes',
            NOW() - INTERVAL '30 minutes'
        ) RETURNING id INTO order_id_2;
        
        -- Create order items for order 2
        INSERT INTO order_items (
            order_id,
            menu_item_id,
            quantity,
            unit_price,
            total_price
        ) VALUES (
            order_id_2,
            sample_menu_item_id,
            1,
            18.50,
            18.50
        );
        
        -- Create sample order 3 (preparing)
        INSERT INTO orders (
            id,
            restaurant_id,
            staff_id,
            customer_name,
            order_status,
            payment_status,
            total_amount,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            sample_restaurant_id,
            sample_staff_id,
            'Mike Johnson',
            'preparing',
            'pending',
            32.75,
            NOW() - INTERVAL '15 minutes',
            NOW() - INTERVAL '15 minutes'
        ) RETURNING id INTO order_id_3;
        
        -- Create order items for order 3
        INSERT INTO order_items (
            order_id,
            menu_item_id,
            quantity,
            unit_price,
            total_price
        ) VALUES (
            order_id_3,
            sample_menu_item_id,
            3,
            10.92,
            32.76
        );
        
        RAISE NOTICE 'Sample orders created successfully';
        
    ELSE
        RAISE NOTICE 'Missing required data: restaurant_id=%, staff_id=%, menu_item_id=%', 
                     sample_restaurant_id, sample_staff_id, sample_menu_item_id;
    END IF;
END $$;
