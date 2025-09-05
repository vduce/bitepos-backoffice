-- Check the orders table structure and constraints
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'orders' 
ORDER BY ordinal_position;

-- Check if there are any check constraints on order_status
SELECT 
    conname as constraint_name,
    contype as constraint_type,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'orders'::regclass 
AND contype = 'c';

-- Check existing orders and their statuses
SELECT 
    id,
    restaurant_id,
    customer_name,
    order_status,
    total_amount,
    payment_status,
    created_at
FROM orders 
ORDER BY created_at DESC 
LIMIT 10;

-- Check what order statuses are currently in use
SELECT DISTINCT order_status, COUNT(*) as count 
FROM orders 
GROUP BY order_status 
ORDER BY count DESC;

-- Check if order_status is an enum type
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname = 'order_status'
ORDER BY e.enumsortorder;
