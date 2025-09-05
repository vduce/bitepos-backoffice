-- Create sample orders with correct status values based on existing constraints
-- First check what order statuses are allowed and create sample orders accordingly

DO $$
DECLARE
    restaurant_uuid UUID;
    staff_uuid UUID;
    order_uuid UUID;
    menu_item_uuid UUID;
    menu_item_price DECIMAL(10,2);
BEGIN
    -- Get first active restaurant and staff
    SELECT r.id, u.id INTO restaurant_uuid, staff_uuid
    FROM restaurants r
    JOIN users u ON u.restaurant_id = r.id
    WHERE u.role IN ('waiter', 'chef') AND u.is_active = true AND r.is_active = true
    LIMIT 1;
    
    IF restaurant_uuid IS NOT NULL AND staff_uuid IS NOT NULL THEN
        RAISE NOTICE 'Found restaurant: % and staff: %', restaurant_uuid, staff_uuid;
        
        -- Get a menu item from this restaurant
        SELECT id, price INTO menu_item_uuid, menu_item_price
        FROM menu_items
        WHERE restaurant_id = restaurant_uuid AND is_available = true
        LIMIT 1;
        
        IF menu_item_uuid IS NOT NULL THEN
            RAISE NOTICE 'Found menu item: % with price: %', menu_item_uuid, menu_item_price;
            
            -- Create first sample order with 'pending' status (most common status)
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
                'pending',
                menu_item_price * 2,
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
                menu_item_price,
                menu_item_price * 2,
                'Extra spicy please'
            );
            
            RAISE NOTICE 'Created first order: %', order_uuid;
            
            -- Create second sample order with 'confirmed' status if it exists
            BEGIN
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
                    'confirmed',
                    menu_item_price,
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
                    menu_item_price,
                    menu_item_price,
                    'No onions'
                );
                
                RAISE NOTICE 'Created second order: %', order_uuid;
            EXCEPTION
                WHEN check_violation THEN
                    RAISE NOTICE 'Status "confirmed" not allowed, trying "processing"';
                    
                    -- Try with 'processing' status
                    BEGIN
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
                            '3',
                            'Jane Smith',
                            'processing',
                            menu_item_price,
                            'pending',
                            NOW() - INTERVAL '5 minutes',
                            NOW() - INTERVAL '5 minutes'
                        ) RETURNING id INTO order_uuid;
                        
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
                            1,
                            menu_item_price,
                            menu_item_price
                        );
                        
                        RAISE NOTICE 'Created order with processing status: %', order_uuid;
                    EXCEPTION
                        WHEN check_violation THEN
                            RAISE NOTICE 'Status "processing" also not allowed, skipping second order';
                    END;
            END;
            
        ELSE
            RAISE NOTICE 'No menu items found for restaurant: %', restaurant_uuid;
        END IF;
    ELSE
        RAISE NOTICE 'No active restaurants or staff found!';
    END IF;
END $$;

-- Show created orders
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
