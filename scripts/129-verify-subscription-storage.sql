-- Verify Stripe subscription storage and data integrity

-- Check if all required tables exist
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE tablename IN ('stripe_customers', 'stripe_subscriptions', 'subscription_history', 'stripe_invoices')
ORDER BY tablename;

-- Check table structures
\d stripe_customers
\d stripe_subscriptions  
\d subscription_history
\d stripe_invoices

-- Check if restaurants table has required columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
AND column_name IN (
    'subscription_plan', 
    'subscription_status', 
    'subscription_expires_at', 
    'billing_cycle', 
    'stripe_customer_id', 
    'stripe_subscription_id'
)
ORDER BY column_name;

-- Check current data in Stripe tables
SELECT 'stripe_customers' as table_name, COUNT(*) as record_count FROM stripe_customers
UNION ALL
SELECT 'stripe_subscriptions' as table_name, COUNT(*) as record_count FROM stripe_subscriptions  
UNION ALL
SELECT 'subscription_history' as table_name, COUNT(*) as record_count FROM subscription_history
UNION ALL
SELECT 'stripe_invoices' as table_name, COUNT(*) as record_count FROM stripe_invoices;

-- Show sample data from each table (if any exists)
SELECT 'Recent stripe_customers:' as info;
SELECT id, restaurant_id, email, name, created_at 
FROM stripe_customers 
ORDER BY created_at DESC 
LIMIT 5;

SELECT 'Recent stripe_subscriptions:' as info;
SELECT id, restaurant_id, stripe_customer_id, status, price_id, current_period_start, current_period_end
FROM stripe_subscriptions 
ORDER BY created_at DESC 
LIMIT 5;

SELECT 'Recent subscription_history:' as info;
SELECT id, restaurant_id, event_type, plan_name, status, amount, currency, created_at
FROM subscription_history 
ORDER BY created_at DESC 
LIMIT 5;

-- Check restaurants with subscription data
SELECT 'Restaurants with subscriptions:' as info;
SELECT 
    r.id,
    r.name,
    r.email,
    r.subscription_plan,
    r.subscription_status,
    r.subscription_expires_at,
    r.billing_cycle,
    r.stripe_customer_id,
    r.stripe_subscription_id
FROM restaurants r
WHERE r.stripe_customer_id IS NOT NULL 
   OR r.stripe_subscription_id IS NOT NULL
   OR r.subscription_plan != 'free'
ORDER BY r.created_at DESC;

-- Check for orphaned subscriptions (subscriptions without restaurant_id)
SELECT 'Orphaned subscriptions (no restaurant_id):' as info;
SELECT 
    s.id,
    s.stripe_customer_id,
    s.status,
    s.price_id,
    s.current_period_start,
    s.current_period_end,
    c.email as customer_email
FROM stripe_subscriptions s
LEFT JOIN stripe_customers c ON s.stripe_customer_id = c.id
WHERE s.restaurant_id IS NULL
ORDER BY s.created_at DESC;

-- Check RLS policies
SELECT 'RLS policies on Stripe tables:' as info;
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename IN ('stripe_customers', 'stripe_subscriptions', 'subscription_history', 'stripe_invoices')
ORDER BY tablename, policyname;

-- Check indexes
SELECT 'Indexes on Stripe tables:' as info;
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename IN ('stripe_customers', 'stripe_subscriptions', 'subscription_history', 'stripe_invoices')
ORDER BY tablename, indexname;

SELECT '✅ Verification complete!' as status;
