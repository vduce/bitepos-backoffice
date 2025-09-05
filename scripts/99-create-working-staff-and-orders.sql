-- Create the exact staff member that's failing and test orders
-- Using the EXACT ID from the error: 54691360-ec3d-4c35-97cb-917a32dc77f1

-- First, let's see if this user already exists
SELECT 
    'Current user status:' as section,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified
FROM users 
WHERE id = '54691360-ec3d-4c35-97cb-917a32dc77f1';

-- Get the first restaurant to assign this staff to
SELECT 
    'Available restaurants:' as section,
    id,
    name,
    user_id
FROM restaurants 
ORDER BY created_at 
LIMIT 3;

-- If the user doesn't exist, create them
INSERT INTO users (
    id,
    email,
    first_name,
    last_name,
    role,
    is_active,
    email_verified,
    password_hash,
    restaurant_id,
    created_at,
    updated_at
)
SELECT 
    '54691360-ec3d-4c35-97cb-917a32dc77f1'::uuid,
    'waiter@restaurant.com',
    'Test',
    'Waiter',
    'waiter'::user_role,
    true,
    true,
    '$2a$10$defaulthashforwaiterlogin',
    r.id,
    NOW(),
    NOW()
FROM restaurants r
ORDER BY r.created_at
LIMIT 1
ON CONFLICT (id) DO UPDATE SET
    role = 'waiter'::user_role,
    is_active = true,
    email_verified = true,
    restaurant_id = EXCLUDED.restaurant_id,
    updated_at = NOW();

-- Create some test orders for this restaurant
INSERT INTO orders (
    id,
    restaurant_id,
    staff_id,
    table_number,
    customer_name,
    customer_phone,
    customer_email,
    order_status,
    total_amount,
    payment_status,
    notes,
    created_at,
    updated_at
)
SELECT 
    gen_random_uuid(),
    r.id,
    '54691360-ec3d-4c35-97cb-917a32dc77f1'::uuid,
    (CASE WHEN i = 1 THEN 5 WHEN i = 2 THEN 8 ELSE 12 END),
    (CASE WHEN i = 1 THEN 'John Doe' WHEN i = 2 THEN 'Jane Smith' ELSE 'Bob Wilson' END),
    (CASE WHEN i = 1 THEN '+1234567890' WHEN i = 2 THEN '+1987654321' ELSE '+1122334455' END),
    (CASE WHEN i = 1 THEN 'john@email.com' WHEN i = 2 THEN 'jane@email.com' ELSE 'bob@email.com' END),
    (CASE WHEN i = 1 THEN 'pending' WHEN i = 2 THEN 'preparing' ELSE 'ready' END)::order_status,
    (CASE WHEN i = 1 THEN 25.50 WHEN i = 2 THEN 18.75 ELSE 32.25 END),
    'pending'::payment_status,
    (CASE WHEN i = 1 THEN 'Extra spicy please' WHEN i = 2 THEN 'No onions' ELSE 'Table by window' END),
    NOW() - (i || ' minutes')::interval,
    NOW() - (i || ' minutes')::interval
FROM restaurants r
CROSS JOIN generate_series(1, 3) as i
ORDER BY r.created_at
LIMIT 3;

-- Create order items for these orders
INSERT INTO order_items (
    id,
    order_id,
    menu_item_id,
    quantity,
    unit_price,
    total_price,
    special_instructions
)
SELECT 
    gen_random_uuid(),
    o.id,
    mi.id,
    (CASE WHEN random() > 0.5 THEN 1 ELSE 2 END),
    mi.price,
    mi.price * (CASE WHEN random() > 0.5 THEN 1 ELSE 2 END),
    (CASE WHEN random() > 0.7 THEN 'Extra sauce' ELSE NULL END)
FROM orders o
CROSS JOIN LATERAL (
    SELECT id, price 
    FROM menu_items 
    WHERE restaurant_id = o.restaurant_id 
    ORDER BY random() 
    LIMIT 2
) mi
WHERE o.staff_id = '54691360-ec3d-4c35-97cb-917a32dc77f1'::uuid
LIMIT 6;

-- Verify the results
SELECT 
    'Final verification:' as section,
    'User exists:' as check_type,
    COUNT(*) as count
FROM users 
WHERE id = '54691360-ec3d-4c35-97cb-917a32dc77f1';

SELECT 
    'Final verification:' as section,
    'Orders for this staff:' as check_type,
    COUNT(*) as count
FROM orders 
WHERE staff_id = '54691360-ec3d-4c35-97cb-917a32dc77f1';

SELECT 
    'Final verification:' as section,
    'Order items for this staff:' as check_type,
    COUNT(*) as count
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE o.staff_id = '54691360-ec3d-4c35-97cb-917a32dc77f1';

-- Show the actual orders that should appear
SELECT 
    'Orders that should show in staff dashboard:' as section,
    o.id,
    o.table_number,
    o.customer_name,
    o.order_status,
    o.total_amount,
    o.created_at,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.staff_id = '54691360-ec3d-4c35-97cb-917a32dc77f1'
GROUP BY o.id, o.table_number, o.customer_name, o.order_status, o.total_amount, o.created_at
ORDER BY o.created_at DESC;
