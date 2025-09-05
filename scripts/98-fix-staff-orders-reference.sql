-- Fix the orders table to use the correct staff reference
-- First check the current orders table structure

SELECT 
    'Orders table structure:' as section,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'orders' 
ORDER BY ordinal_position;

-- Check if staff_id column exists and what it references
SELECT 
    'Foreign key constraints on orders:' as section,
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name = 'orders'
    AND kcu.column_name LIKE '%staff%';

-- If staff_id doesn't exist, add it
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'orders' AND column_name = 'staff_id'
    ) THEN
        ALTER TABLE orders ADD COLUMN staff_id UUID REFERENCES users(id);
        RAISE NOTICE 'Added staff_id column to orders table';
    ELSE
        RAISE NOTICE 'staff_id column already exists in orders table';
    END IF;
END $$;

-- Update existing orders to have a staff_id if they don't have one
UPDATE orders 
SET staff_id = (
    SELECT u.id 
    FROM users u 
    WHERE u.restaurant_id = orders.restaurant_id 
        AND u.role IN ('waiter', 'chef') 
        AND u.is_active = true
    LIMIT 1
)
WHERE staff_id IS NULL 
    AND restaurant_id IS NOT NULL;

-- Show the result
SELECT 
    'Orders with staff assigned:' as section,
    COUNT(*) as total_orders,
    COUNT(staff_id) as orders_with_staff,
    COUNT(*) - COUNT(staff_id) as orders_without_staff
FROM orders;
