-- Check current constraint
SELECT conname, consrc 
FROM pg_constraint 
WHERE conrelid = 'orders'::regclass 
AND contype = 'c' 
AND conname LIKE '%status%';

-- Drop the existing check constraint
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_status_check;

-- Add new check constraint that includes all valid statuses
ALTER TABLE orders 
ADD CONSTRAINT orders_order_status_check 
CHECK (order_status IN ('active', 'preparing', 'ready', 'completed', 'cancelled'));

-- Verify the constraint was added correctly
SELECT conname, consrc 
FROM pg_constraint 
WHERE conrelid = 'orders'::regclass 
AND contype = 'c' 
AND conname = 'orders_order_status_check';

COMMIT;
