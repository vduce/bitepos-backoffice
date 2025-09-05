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

-- Update existing menu items with default prep times based on category
UPDATE menu_items 
SET prep_time_minutes = CASE 
    WHEN LOWER(category) LIKE '%drink%' OR LOWER(category) LIKE '%beverage%' THEN 2
    WHEN LOWER(category) LIKE '%salad%' OR LOWER(category) LIKE '%appetizer%' THEN 8
    WHEN LOWER(category) LIKE '%soup%' THEN 10
    WHEN LOWER(category) LIKE '%dessert%' THEN 12
    WHEN LOWER(category) LIKE '%main%' OR LOWER(category) LIKE '%entree%' THEN 20
    WHEN LOWER(category) LIKE '%pizza%' THEN 18
    WHEN LOWER(category) LIKE '%pasta%' THEN 15
    ELSE 15
END
WHERE prep_time_minutes IS NULL OR prep_time_minutes = 0;

COMMIT;
