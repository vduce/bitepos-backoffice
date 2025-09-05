-- Debug subscription system issues

-- Check if subscription_plans table exists
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'subscription_plans') 
    THEN 'subscription_plans table EXISTS' 
    ELSE 'subscription_plans table MISSING' 
  END as table_status;

-- Check subscription_plans data
SELECT COUNT(*) as plans_count FROM subscription_plans;
SELECT name, display_name FROM subscription_plans ORDER BY display_order;

-- Check restaurants table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
AND column_name IN ('subscription_plan', 'subscription_status', 'billing_cycle', 'subscription_expires_at');

-- Check restaurants subscription data
SELECT id, name, subscription_plan, subscription_status 
FROM restaurants 
LIMIT 5;

-- Check users table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('id', 'restaurant_id');

-- Check user-restaurant relationships
SELECT u.id as user_id, u.restaurant_id, r.name as restaurant_name
FROM users u
LEFT JOIN restaurants r ON u.restaurant_id = r.id
LIMIT 5;

-- Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename IN ('subscription_plans', 'restaurants', 'users');
