-- Drop existing tables if they have wrong structure
DROP TABLE IF EXISTS subscription_history CASCADE;
DROP TABLE IF EXISTS stripe_customers CASCADE;
DROP TABLE IF EXISTS stripe_subscriptions CASCADE;

-- Create stripe_subscriptions table
CREATE TABLE stripe_subscriptions (
    id TEXT PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_customer_id TEXT NOT NULL,
    status TEXT NOT NULL,
    price_id TEXT,
    quantity INTEGER DEFAULT 1,
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create stripe_customers table
CREATE TABLE stripe_customers (
    id TEXT PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    email TEXT,
    name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create subscription_history table
CREATE TABLE subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL,
    status TEXT NOT NULL,
    amount INTEGER, -- in cents
    currency TEXT DEFAULT 'eur',
    billing_period_start TIMESTAMPTZ,
    billing_period_end TIMESTAMPTZ,
    stripe_subscription_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_stripe_subscriptions_restaurant_id ON stripe_subscriptions(restaurant_id);
CREATE INDEX idx_stripe_subscriptions_customer_id ON stripe_subscriptions(stripe_customer_id);
CREATE INDEX idx_stripe_customers_restaurant_id ON stripe_customers(restaurant_id);
CREATE INDEX idx_subscription_history_restaurant_id ON subscription_history(restaurant_id);

-- Enable RLS
ALTER TABLE stripe_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - using user_id instead of owner_id
DROP POLICY IF EXISTS "Users can view their own stripe subscriptions" ON stripe_subscriptions;
CREATE POLICY "Users can view their own stripe subscriptions" ON stripe_subscriptions
    FOR ALL USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r 
            WHERE r.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can view their own stripe customers" ON stripe_customers;
CREATE POLICY "Users can view their own stripe customers" ON stripe_customers
    FOR ALL USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r 
            WHERE r.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can view their own subscription history" ON subscription_history;
CREATE POLICY "Users can view their own subscription history" ON subscription_history
    FOR ALL USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r 
            WHERE r.user_id = auth.uid()
        )
    );

-- Grant permissions to service role
GRANT ALL ON stripe_subscriptions TO service_role;
GRANT ALL ON stripe_customers TO service_role;
GRANT ALL ON subscription_history TO service_role;
