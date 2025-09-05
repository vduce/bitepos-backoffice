-- Debug script to check special instructions data
SELECT 
    o.id as order_id,
    o.order_status,
    oi.id as order_item_id,
    oi.special_instructions,
    mi.name as menu_item_name
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN menu_items mi ON oi.menu_item_id = mi.id
WHERE o.order_status IN ('active', 'preparing', 'ready')
ORDER BY o.created_at DESC
LIMIT 10;

-- Check if special_instructions column exists
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'order_items' AND column_name = 'special_instructions';

-- Check sample data
SELECT * FROM order_items WHERE special_instructions IS NOT NULL LIMIT 5;
