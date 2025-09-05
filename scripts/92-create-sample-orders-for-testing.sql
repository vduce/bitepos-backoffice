-- Create sample orders for testing staff dashboard
-- First, let's check what restaurants and staff exist
SELECT 'Available restaurants and staff:' as info;
SELECT 
    r.id as restaurant_id,
    r.name as restaurant_name,
    u.id as staff_id,
    u.email as staff_email,
    u.role as staff_role
FROM restaurants r
JOIN users u ON u.restaurant_id = r.id
WHERE u.role IN ('waiter', 'chef') AND u.is_active = true
ORDER BY r.name, u.role;

-- Create some sample orders for testing
DO $$
DECLARE
    restaurant_uuid UUID;
    staff_uuid UUID;
    order_uuid UUID;
    menu_item_uuid UUID;
BEGIN
    -- Get first active restaurant and staff
    SELECT r.id, u.id INTO restaurant_uuid, staff_uuid
    FROM restaurants r
    JOIN users u ON u.restaurant_id = r.id
    WHERE u.role IN ('waiter', 'chef') AND u.is_active = true AND r.is_active = true
    LIMIT 1;
    
    IF restaurant_uuid IS NOT NULL AND staff_uuid IS NOT NULL THEN
        -- Get a menu item from this restaurant
        SELECT id INTO menu_item_uuid
        FROM menu_items
        WHERE restaurant_id = restaurant_uuid AND is_available = true
        LIMIT 1;
        
        IF menu_item_uuid IS NOT NULL THEN
            -- Create first sample order (active status)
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
                created_at,
                updated_at
            ) VALUES (
                gen_random_uuid(),
                restaurant_uuid,
                staff_uuid,
                '5',
                'John Doe',
                '+1234567890',
                'active',
                25.50,
                'pending',
                NOW() - INTERVAL '10 minutes',
                NOW() - INTERVAL '10 minutes'
            ) RETURNING id INTO order_uuid;
            
            -- Add order items for first order
            INSERT INTO order_items (
                id,
                order_id,
                menu_item_id,
                quantity,
                unit_price,
                total_price,
                special_instructions
            ) VALUES (
                gen_random_uuid(),
                order_uuid,
                menu_item_uuid,
                2,
                12.75,
                25.50,
                'Extra spicy please'
            );
            
            -- Create second sample order (preparing status)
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
                created_at,
                updated_at
            ) VALUES (
                gen_random_uuid(),
                restaurant_uuid,
                staff_uuid,
                '3',
                'Jane Smith',
                '+1987654321',
                'preparing',
                18.00,
                'pending',
                NOW() - INTERVAL '5 minutes',
                NOW() - INTERVAL '5 minutes'
            ) RETURNING id INTO order_uuid;
            
            -- Add order items for second order
            INSERT INTO order_items (
                id,
                order_id,
                menu_item_id,
                quantity,
                unit_price,
                total_price,
                special_instructions
            ) VALUES (
                gen_random_uuid(),
                order_uuid,
                menu_item_uuid,
                1,
                18.00,
                18.00,
                'No onions'
            );
            
            -- Create third sample order (in_progress status)
            INSERT INTO orders (
                id,
                restaurant_id,
                staff_id,
                table_number,
                customer_name,
                order_status,
                total_amount,
                payment_status,
                created_at,
                updated_at
            ) VALUES (
                gen_random_uuid(),
                restaurant_uuid,
                staff_uuid,
                '7',
                'Walk-in Customer',
                'in_progress',
                32.25,
                'pending',
                NOW() - INTERVAL '15 minutes',
                NOW() - INTERVAL '15 minutes'
            ) RETURNING id INTO order_uuid;
            
            -- Add order items for third order
            INSERT INTO order_items (
                id,
                order_id,
                menu_item_id,
                quantity,
                unit_price,
                total_price
            ) VALUES (
                gen_random_uuid(),
                order_uuid,
                menu_item_uuid,
                2,
                16.125,
                32.25
            );
            
            RAISE NOTICE 'Created 3 sample orders for restaurant: % with staff: %', restaurant_uuid, staff_uuid;
        ELSE
            RAISE NOTICE 'No menu items found for restaurant: %', restaurant_uuid;
        END IF;
    ELSE
        RAISE NOTICE 'No active restaurants or staff found!';
    END IF;
END $$;

-- Verify the sample orders were created
SELECT 'Created sample orders:' as info;
SELECT 
    o.id,
    o.table_number,
    o.customer_name,
    o.order_status,
    o.total_amount,
    o.created_at,
    r.name as restaurant_name,
    u.email as staff_email
FROM orders o
JOIN restaurants r ON o.restaurant_id = r.id
JOIN users u ON o.staff_id = u.id
WHERE o.created_at > NOW() - INTERVAL '1 hour'
ORDER BY o.created_at DESC;

-- Show order items for the sample orders
SELECT 'Order items for sample orders:' as info;
SELECT 
    oi.order_id,
    oi.quantity,
    oi.unit_price,
    oi.total_price,
    oi.special_instructions,
    mi.name as menu_item_name
FROM order_items oi
JOIN menu_items mi ON oi.menu_item_id = mi.id
JOIN orders o ON oi.order_id = o.id
WHERE o.created_at > NOW() - INTERVAL '1 hour'
ORDER BY oi.order_id;
