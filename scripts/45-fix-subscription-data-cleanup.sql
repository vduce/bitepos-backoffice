-- Step 1: Check current subscription_plan values
SELECT DISTINCT subscription_plan, COUNT(*) as count 
FROM restaurants 
GROUP BY subscription_plan;

-- Step 2: Update any invalid subscription_plan values to 'free'
UPDATE restaurants 
SET subscription_plan = 'free'
WHERE subscription_plan IS NULL 
   OR subscription_plan = '' 
   OR TRIM(subscription_plan) = ''
   OR subscription_plan NOT IN ('free', 'pro', 'enterprise');

-- Step 3: Update any invalid subscription_status values
UPDATE restaurants 
SET subscription_status = 'active'
WHERE subscription_status IS NULL 
   OR subscription_status = '' 
   OR TRIM(subscription_status) = ''
   OR subscription_status NOT IN ('active', 'inactive', 'cancelled', 'expired');

-- Step 4: Verify the cleanup
SELECT DISTINCT subscription_plan, subscription_status, COUNT(*) as count 
FROM restaurants 
GROUP BY subscription_plan, subscription_status;

-- Step 5: Show all restaurant data to verify
SELECT id, name, subscription_plan, subscription_status FROM restaurants;
