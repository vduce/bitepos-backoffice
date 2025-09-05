-- Debug the staff verification issue
-- Check what enum values are allowed for user_role
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value,
    e.enumsortorder
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'user_role'
ORDER BY e.enumsortorder;

-- Check what enum values are allowed for order_status
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value,
    e.enumsortorder
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'order_status'
ORDER BY e.enumsortorder;

-- Check all users with waiter/chef roles
SELECT 
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified,
    created_at
FROM users 
WHERE role IN ('waiter', 'chef')
ORDER BY created_at DESC;

-- Check the specific staff member that's failing
SELECT 
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified,
    created_at
FROM users 
WHERE id = 'ea87a31c-539c-49e1-93a9-55a94fa46acb';

-- Check all orders to see what we have
SELECT 
    id,
    restaurant_id,
    customer_name,
    order_status,
    total_amount,
    created_at,
    (SELECT COUNT(*) FROM order_items WHERE order_id = orders.id) as item_count
FROM orders 
ORDER BY created_at DESC 
LIMIT 20;

-- Check orders that should be "active" (not completed/cancelled)
SELECT 
    id,
    restaurant_id,
    customer_name,
    order_status,
    total_amount,
    created_at
FROM orders 
WHERE order_status NOT IN ('completed', 'cancelled')
ORDER BY created_at DESC;
