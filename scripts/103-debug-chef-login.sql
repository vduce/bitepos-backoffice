-- Debug chef login and check existing chef accounts
SELECT 
    s.id,
    s.email,
    s.first_name,
    s.last_name,
    s.role,
    s.is_active,
    s.restaurant_id,
    r.name as restaurant_name
FROM staff s
LEFT JOIN restaurants r ON s.restaurant_id = r.id
WHERE s.role = 'chef'
ORDER BY s.created_at DESC;

-- Check if there are any active orders for testing
SELECT 
    o.id,
    o.status,
    o.table_number,
    o.customer_name,
    o.notes,
    o.created_at
FROM orders o
WHERE o.status IN ('active', 'preparing', 'ready')
ORDER BY o.created_at DESC
LIMIT 10;
