-- Debug script to show actual table structures and data
-- First, let's see what columns actually exist in each table

SELECT 'RESTAURANTS TABLE STRUCTURE' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
ORDER BY ordinal_position;

SELECT 'USERS TABLE STRUCTURE' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

SELECT 'ORDERS TABLE STRUCTURE' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'orders' 
ORDER BY ordinal_position;

SELECT 'ORDER_ITEMS TABLE STRUCTURE' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'order_items' 
ORDER BY ordinal_position;

-- Show actual data
SELECT 'RESTAURANTS DATA' as info;
SELECT id, name, created_at FROM restaurants LIMIT 5;

SELECT 'USERS DATA' as info;
SELECT id, email, first_name, last_name, role, restaurant_id, is_active FROM users LIMIT 10;

SELECT 'ORDERS DATA' as info;
SELECT id, restaurant_id, staff_id, customer_name, order_status, total_amount, created_at FROM orders ORDER BY created_at DESC LIMIT 10;

SELECT 'ORDER ITEMS DATA' as info;
SELECT oi.id, oi.order_id, oi.menu_item_id, oi.quantity, oi.unit_price, oi.total_price, mi.name as menu_item_name
FROM order_items oi
LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
LIMIT 10;

-- Check enum values
SELECT 'ORDER STATUS ENUM VALUES' as info;
SELECT unnest(enum_range(NULL::order_status)) as status_value;

SELECT 'USER ROLE ENUM VALUES' as info;
SELECT unnest(enum_range(NULL::user_role)) as role_value;
