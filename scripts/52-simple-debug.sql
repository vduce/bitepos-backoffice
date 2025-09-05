-- Simple debug to check what's causing the 500 error

-- Check if subscription_plans table exists
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_name = 'subscription_plans'
) as subscription_plans_exists;

-- Check if it has data
SELECT COUNT(*) as plan_count FROM subscription_plans;

-- Show the plans if they exist
SELECT name, display_name, price_monthly FROM subscription_plans;

-- Check restaurants table subscription columns
SELECT 
    COUNT(*) as restaurant_count,
    COUNT(subscription_plan) as has_subscription_plan,
    COUNT(subscription_status) as has_subscription_status
FROM restaurants;
