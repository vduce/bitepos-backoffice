-- Add chef-specific columns to orders table for better kitchen management
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS chef_id TEXT,
ADD COLUMN IF NOT EXISTS started_preparing_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS ready_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Create index for better chef order queries (without foreign key constraint)
CREATE INDEX IF NOT EXISTS idx_orders_chef_status ON orders(chef_id, order_status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status_created ON orders(restaurant_id, order_status, created_at);

-- Update existing active orders to have proper status flow
UPDATE orders 
SET order_status = 'active' 
WHERE order_status = 'pending';

-- Add prep_time_minutes column to menu_items if it doesn't exist
ALTER TABLE menu_items 
ADD COLUMN IF NOT EXISTS prep_time_minutes INTEGER DEFAULT 15;

-- Update existing menu items with default prep times (using name patterns since category doesn't exist)
UPDATE menu_items 
SET prep_time_minutes = CASE 
    WHEN LOWER(name) LIKE '%drink%' OR LOWER(name) LIKE '%juice%' OR LOWER(name) LIKE '%coffee%' OR LOWER(name) LIKE '%tea%' OR LOWER(name) LIKE '%soda%' THEN 2
    WHEN LOWER(name) LIKE '%salad%' OR LOWER(name) LIKE '%appetizer%' OR LOWER(name) LIKE '%starter%' THEN 8
    WHEN LOWER(name) LIKE '%soup%' THEN 10
    WHEN LOWER(name) LIKE '%dessert%' OR LOWER(name) LIKE '%cake%' OR LOWER(name) LIKE '%ice cream%' THEN 12
    WHEN LOWER(name) LIKE '%pizza%' THEN 18
    WHEN LOWER(name) LIKE '%pasta%' OR LOWER(name) LIKE '%noodle%' THEN 15
    WHEN LOWER(name) LIKE '%burger%' OR LOWER(name) LIKE '%sandwich%' THEN 12
    WHEN LOWER(name) LIKE '%chicken%' OR LOWER(name) LIKE '%beef%' OR LOWER(name) LIKE '%fish%' OR LOWER(name) LIKE '%steak%' THEN 20
    ELSE 15
END
WHERE prep_time_minutes IS NULL OR prep_time_minutes = 0;

COMMIT;
