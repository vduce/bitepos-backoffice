-- Verify subscription data is being stored correctly
SELECT 
    'stripe_subscriptions' as table_name,
    COUNT(*) as record_count
FROM stripe_subscriptions
UNION ALL
SELECT 
    'stripe_customers' as table_name,
    COUNT(*) as record_count
FROM stripe_customers
UNION ALL
SELECT 
    'subscription_history' as table_name,
    COUNT(*) as record_count
FROM subscription_history;

-- Check recent subscription data
SELECT 
    id,
    restaurant_id,
    stripe_customer_id,
    status,
    price_id,
    current_period_start,
    current_period_end,
    created_at
FROM stripe_subscriptions 
ORDER BY created_at DESC 
LIMIT 5;

-- Check restaurant subscription status
SELECT 
    r.id,
    r.name,
    r.subscription_plan,
    r.subscription_status,
    r.subscription_expires_at,
    r.stripe_subscription_id,
    ss.status as stripe_status
FROM restaurants r
LEFT JOIN stripe_subscriptions ss ON r.stripe_subscription_id = ss.id
WHERE r.subscription_plan != 'free' OR r.stripe_subscription_id IS NOT NULL
ORDER BY r.updated_at DESC
LIMIT 5;

-- Check subscription history
SELECT 
    restaurant_id,
    plan_name,
    status,
    amount,
    currency,
    billing_period_start,
    billing_period_end,
    created_at
FROM subscription_history 
ORDER BY created_at DESC 
LIMIT 5;

-- Check for any errors in table structure
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name IN ('stripe_subscriptions', 'stripe_customers', 'subscription_history')
ORDER BY table_name, ordinal_position;
