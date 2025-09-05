-- Check if stripe tables exist and their structure
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name IN ('stripe_subscriptions', 'stripe_customers', 'subscription_history')
ORDER BY table_name, ordinal_position;

-- Check restaurants table structure for owner reference
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'restaurants'
ORDER BY ordinal_position;

-- Check existing subscription data
SELECT COUNT(*) as stripe_subscriptions_count FROM stripe_subscriptions;
SELECT COUNT(*) as stripe_customers_count FROM stripe_customers;
SELECT COUNT(*) as subscription_history_count FROM subscription_history;
