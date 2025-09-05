-- Cleanup unused subscription tables and create the core subscription system

-- First, let's see what subscription-related tables exist
DO $$
DECLARE
    table_name text;
BEGIN
    -- List of tables to potentially drop
    FOR table_name IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename LIKE '%subscription%' 
        OR tablename LIKE '%payment%'
    LOOP
        RAISE NOTICE 'Found table: %', table_name;
    END LOOP;
END $$;

-- Drop unused subscription tables if they exist
DROP TABLE IF EXISTS subscription_payments CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create webhook events tracking table
CREATE TABLE IF NOT EXISTS stripe_webhook_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    stripe_event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe customers table
CREATE TABLE IF NOT EXISTS stripe_customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_customer_id TEXT UNIQUE NOT NULL,
    email TEXT,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe subscriptions table
CREATE TABLE IF NOT EXISTS stripe_subscriptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT NOT NULL,
    plan_name TEXT NOT NULL DEFAULT 'standard',
    status TEXT NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    billing_cycle TEXT DEFAULT 'monthly',
    amount DECIMAL(10,2) DEFAULT 0,
    currency TEXT DEFAULT 'EUR',
    price_id TEXT,
    quantity INTEGER DEFAULT 1,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe invoices table
CREATE TABLE IF NOT EXISTS stripe_invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_invoice_id TEXT UNIQUE NOT NULL,
    stripe_subscription_id TEXT,
    stripe_customer_id TEXT NOT NULL,
    amount_paid DECIMAL(10,2) DEFAULT 0,
    currency TEXT DEFAULT 'EUR',
    status TEXT,
    invoice_pdf TEXT,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription history table
CREATE TABLE IF NOT EXISTS subscription_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan TEXT,
    to_plan TEXT NOT NULL,
    action TEXT NOT NULL, -- 'created', 'upgraded', 'downgraded', 'canceled', 'synced'
    stripe_subscription_id TEXT,
    amount DECIMAL(10,2) DEFAULT 0,
    currency TEXT DEFAULT 'EUR',
    billing_cycle TEXT DEFAULT 'monthly',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add missing columns to restaurants table
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS billing_cycle TEXT DEFAULT 'monthly';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stripe_customers_restaurant_id ON stripe_customers(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_customers_stripe_id ON stripe_customers(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_restaurant_id ON stripe_subscriptions(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_stripe_id ON stripe_subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_stripe_invoices_restaurant_id ON stripe_invoices(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_subscription_history_restaurant_id ON subscription_history(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_restaurants_stripe_customer ON restaurants(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_restaurants_stripe_subscription ON restaurants(stripe_subscription_id);

-- Enable RLS on new tables
ALTER TABLE stripe_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for stripe_customers
CREATE POLICY "Users can view their restaurant's stripe customers" ON stripe_customers
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON r.user_id = u.id
            WHERE u.id = auth.uid()
        )
    );

-- Create RLS policies for stripe_subscriptions
CREATE POLICY "Users can view their restaurant's stripe subscriptions" ON stripe_subscriptions
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON r.user_id = u.id
            WHERE u.id = auth.uid()
        )
    );

-- Create RLS policies for stripe_invoices
CREATE POLICY "Users can view their restaurant's stripe invoices" ON stripe_invoices
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON r.user_id = u.id
            WHERE u.id = auth.uid()
        )
    );

-- Create RLS policies for subscription_history
CREATE POLICY "Users can view their restaurant's subscription history" ON subscription_history
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON r.user_id = u.id
            WHERE u.id = auth.uid()
        )
    );

-- Service role policies (for webhooks and API operations)
CREATE POLICY "Service role can manage stripe_customers" ON stripe_customers
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage stripe_subscriptions" ON stripe_subscriptions
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage stripe_invoices" ON stripe_invoices
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage subscription_history" ON subscription_history
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage webhook_events" ON stripe_webhook_events
    FOR ALL USING (auth.role() = 'service_role');

-- Grant necessary permissions
GRANT ALL ON stripe_webhook_events TO service_role;
GRANT ALL ON stripe_customers TO service_role;
GRANT ALL ON stripe_subscriptions TO service_role;
GRANT ALL ON stripe_invoices TO service_role;
GRANT ALL ON subscription_history TO service_role;

GRANT SELECT ON stripe_customers TO authenticated;
GRANT SELECT ON stripe_subscriptions TO authenticated;
GRANT SELECT ON stripe_invoices TO authenticated;
GRANT SELECT ON subscription_history TO authenticated;

-- Show final table structure
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name IN ('restaurants', 'stripe_customers', 'stripe_subscriptions', 'stripe_invoices', 'subscription_history')
ORDER BY table_name, ordinal_position;
