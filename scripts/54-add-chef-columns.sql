-- Add chef-specific columns to orders table for better kitchen management
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS chef_id TEXT,
ADD COLUMN IF NOT EXISTS started_preparing_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS ready_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Add foreign key constraint for chef_id
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'orders_chef_id_fkey'
    ) THEN
        ALTER TABLE orders 
        ADD CONSTRAINT orders_chef_id_fkey 
        FOREIGN KEY (chef_id) REFERENCES users(id);
    END IF;
END $$;

-- Create index for better chef order queries
CREATE INDEX IF NOT EXISTS idx_orders_chef_status ON orders(chef_id, order_status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status_created ON orders(restaurant_id, order_status, created_at);

-- Update existing active orders to have proper status flow
UPDATE orders 
SET order_status = 'active' 
WHERE order_status = 'pending';

COMMIT;
