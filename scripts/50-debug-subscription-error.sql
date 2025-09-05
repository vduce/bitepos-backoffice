-- Debug script to identify subscription API issues
-- Run this to see what's causing the 500 error

-- Check if subscription_plans table exists
SELECT 
    table_name, 
    table_schema
FROM information_schema.tables 
WHERE table_name = 'subscription_plans';

-- Check subscription_plans table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'subscription_plans'
ORDER BY ordinal_position;

-- Check if subscription_plans has any data
SELECT COUNT(*) as plan_count FROM subscription_plans;

-- Show all subscription plans if they exist
SELECT * FROM subscription_plans ORDER BY display_order;

-- Check restaurants table for subscription columns
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
AND column_name IN ('subscription_plan', 'subscription_status', 'subscription_expires_at', 'billing_cycle')
ORDER BY column_name;

-- Check current user's restaurant data
SELECT 
    r.id,
    r.name,
    r.subscription_plan,
    r.subscription_status,
    r.subscription_expires_at,
    r.billing_cycle
FROM restaurants r
LIMIT 5;

-- Check users table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('id', 'restaurant_id')
ORDER BY column_name;

-- Check if there are any users with restaurant_id
SELECT 
    COUNT(*) as users_with_restaurant,
    COUNT(DISTINCT restaurant_id) as unique_restaurants
FROM users 
WHERE restaurant_id IS NOT NULL;

-- Show sample user data
SELECT 
    id,
    email,
    restaurant_id
FROM users 
WHERE restaurant_id IS NOT NULL
LIMIT 3;

-- Check RLS policies on subscription_plans
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'subscription_plans';
