-- Check current constraints on orders table
SELECT conname, pg_get_constraintdef(oid) as definition
FROM pg_constraint 
WHERE conrelid = 'orders'::regclass 
AND contype = 'c' 
AND conname LIKE '%status%';

-- Drop the existing check constraint if it exists
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_status_check;

-- Add new check constraint that includes all valid statuses for chef workflow
ALTER TABLE orders 
ADD CONSTRAINT orders_order_status_check 
CHECK (order_status IN ('active', 'preparing', 'ready', 'completed', 'cancelled'));

-- Verify the constraint was added correctly
SELECT conname, pg_get_constraintdef(oid) as definition
FROM pg_constraint 
WHERE conrelid = 'orders'::regclass 
AND contype = 'c' 
AND conname = 'orders_order_status_check';

-- Show current order statuses to verify they're all valid
SELECT DISTINCT order_status, COUNT(*) 
FROM orders 
GROUP BY order_status;

COMMIT;
