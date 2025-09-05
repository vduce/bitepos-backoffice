-- Check what order statuses are currently allowed
SELECT 'Current order status enum values:' as info;
SELECT unnest(enum_range(NULL::order_status)) as allowed_status;

-- Check what statuses are actually being used in the database
SELECT 'Order statuses currently in use:' as info;
SELECT order_status, COUNT(*) as count 
FROM orders 
GROUP BY order_status 
ORDER BY count DESC;

-- If 'pending' is not allowed, let's add it to the enum
-- First check if it exists
DO $$
BEGIN
    -- Try to add 'pending' to the order_status enum if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'pending' 
        AND enumtypid = (
            SELECT oid FROM pg_type WHERE typname = 'order_status'
        )
    ) THEN
        ALTER TYPE order_status ADD VALUE 'pending';
        RAISE NOTICE 'Added pending status to order_status enum';
    ELSE
        RAISE NOTICE 'pending status already exists in order_status enum';
    END IF;
END $$;

-- Show the updated enum values
SELECT 'Updated order status enum values:' as info;
SELECT unnest(enum_range(NULL::order_status)) as allowed_status;
