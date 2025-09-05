-- Script to help sync existing Stripe subscription data
-- This will help identify restaurants that have Stripe data but no database entries

-- First, let's see the current structure of restaurants table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'restaurants'
AND column_name LIKE '%stripe%' OR column_name LIKE '%subscription%'
ORDER BY ordinal_position;

-- Show all restaurants and their current subscription status
SELECT 
    r.id,
    r.name,
    r.email,
    r.subscription_plan,
    r.subscription_status,
    r.stripe_customer_id,
    r.stripe_subscription_id,
    r.subscription_expires_at,
    r.billing_cycle
FROM restaurants r
ORDER BY r.name;

-- Check for existing stripe data in our tables
SELECT 'stripe_customers' as table_name, COUNT(*) as count FROM stripe_customers
UNION ALL
SELECT 'stripe_subscriptions' as table_name, COUNT(*) as count FROM stripe_subscriptions
UNION ALL
SELECT 'stripe_invoices' as table_name, COUNT(*) as count FROM stripe_invoices
UNION ALL
SELECT 'subscription_history' as table_name, COUNT(*) as count FROM subscription_history;

-- Show restaurants that might have Stripe data but no database records
SELECT 
    r.id,
    r.name,
    r.stripe_customer_id,
    r.stripe_subscription_id,
    CASE WHEN sc.id IS NOT NULL THEN 'YES' ELSE 'NO' END as has_customer_record,
    CASE WHEN ss.id IS NOT NULL THEN 'YES' ELSE 'NO' END as has_subscription_record
FROM restaurants r
LEFT JOIN stripe_customers sc ON r.stripe_customer_id = sc.stripe_customer_id
LEFT JOIN stripe_subscriptions ss ON r.stripe_subscription_id = ss.stripe_subscription_id
WHERE r.stripe_customer_id IS NOT NULL 
   OR r.stripe_subscription_id IS NOT NULL;

-- Show subscription history count per restaurant
SELECT 
    r.name,
    r.subscription_plan,
    COUNT(sh.id) as history_count,
    MAX(sh.created_at) as last_history_entry
FROM restaurants r
LEFT JOIN subscription_history sh ON r.id = sh.restaurant_id
GROUP BY r.id, r.name, r.subscription_plan
ORDER BY r.name;

-- Show webhook events if any
SELECT 
    event_type,
    COUNT(*) as count,
    MAX(created_at) as last_processed,
    SUM(CASE WHEN processed THEN 1 ELSE 0 END) as processed_count
FROM stripe_webhook_events
GROUP BY event_type
ORDER BY count DESC;
