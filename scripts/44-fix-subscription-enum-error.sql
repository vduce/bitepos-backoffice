-- First, check current subscription_plan values
SELECT DISTINCT subscription_plan FROM restaurants;

-- Update any empty or null subscription_plan values to 'free'
UPDATE restaurants 
SET subscription_plan = 'free'
WHERE subscription_plan IS NULL OR subscription_plan = '' OR subscription_plan NOT IN ('free', 'pro', 'enterprise');

-- Also ensure subscription_status is valid
UPDATE restaurants 
SET subscription_status = 'active'
WHERE subscription_status IS NULL OR subscription_status = '' OR subscription_status NOT IN ('active', 'inactive', 'cancelled', 'expired');

-- Verify the updates
SELECT id, name, subscription_plan, subscription_status FROM restaurants;
