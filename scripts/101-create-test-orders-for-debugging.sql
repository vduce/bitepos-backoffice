-- Create test orders with correct status values
-- First let's see what order statuses are actually allowed

-- Insert test orders with valid statuses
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
    created_at
) VALUES 
(
    gen_random_uuid(),
    (SELECT id FROM restaurants LIMIT 1),
    '54691360-ec3d-4c35-97cb-917a32dc77f1',
    '5',
    'Test Customer 1',
    '+1234567890',
    'active',  -- Using 'active' instead of 'pending'
    25.50,
    'pending',
    NOW()
),
(
    gen_random_uuid(),
    (SELECT id FROM restaurants LIMIT 1),
    '54691360-ec3d-4c35-97cb-917a32dc77f1',
    '3',
    'Test Customer 2',
    '+1234567891',
    'preparing',
    18.75,
    'pending',
    NOW() - INTERVAL '10 minutes'
);

-- Add order items for these test orders
INSERT INTO order_items (
    id,
    order_id,
    menu_item_id,
    quantity,
    unit_price,
    total_price
)
SELECT 
    gen_random_uuid(),
    o.id,
    (SELECT id FROM menu_items WHERE restaurant_id = o.restaurant_id LIMIT 1),
    2,
    12.75,
    25.50
FROM orders o 
WHERE o.customer_name LIKE 'Test Customer%'
AND NOT EXISTS (
    SELECT 1 FROM order_items oi WHERE oi.order_id = o.id
);
