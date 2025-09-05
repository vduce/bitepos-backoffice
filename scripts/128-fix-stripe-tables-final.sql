-- Create comprehensive Stripe integration tables
-- This script sets up all required tables for Stripe subscription management

-- Drop existing tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS stripe_invoices CASCADE;
DROP TABLE IF EXISTS subscription_history CASCADE;
DROP TABLE IF EXISTS stripe_subscriptions CASCADE;
DROP TABLE IF EXISTS stripe_customers CASCADE;

-- Create stripe_customers table
CREATE TABLE stripe_customers (
    id TEXT PRIMARY KEY,                    -- Stripe customer ID (cus_xxx)
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    phone TEXT,
    address JSONB,                          -- Store address as JSON
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create stripe_subscriptions table
CREATE TABLE stripe_subscriptions (
    id TEXT PRIMARY KEY,                    -- Stripe subscription ID (sub_xxx)
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_customer_id TEXT REFERENCES stripe_customers(id) ON DELETE CASCADE,
    status TEXT NOT NULL,                   -- active, canceled, past_due, etc.
    price_id TEXT NOT NULL,                 -- Stripe price ID (price_xxx)
    product_id TEXT,                        -- Stripe product ID (prod_xxx)
    quantity INTEGER DEFAULT 1,
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMPTZ,
    trial_start TIMESTAMPTZ,
    trial_end TIMESTAMPTZ,
    metadata JSONB,                         -- Store Stripe metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create subscription_history table for audit trail
CREATE TABLE subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT,
    stripe_customer_id TEXT,
    event_type TEXT NOT NULL,               -- subscription.created, subscription.updated, etc.
    plan_name TEXT,                         -- free, standard, premium
    billing_cycle TEXT,                     -- monthly, yearly
    status TEXT NOT NULL,                   -- active, canceled, etc.
    amount INTEGER,                         -- Price in cents
    currency TEXT DEFAULT 'eur',
    billing_period_start TIMESTAMPTZ,
    billing_period_end TIMESTAMPTZ,
    event_data JSONB,                       -- Store full event data
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create stripe_invoices table
CREATE TABLE stripe_invoices (
    id TEXT PRIMARY KEY,                    -- Stripe invoice ID (in_xxx)
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_customer_id TEXT REFERENCES stripe_customers(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT REFERENCES stripe_subscriptions(id) ON DELETE CASCADE,
    status TEXT NOT NULL,                   -- draft, open, paid, void, uncollectible
    amount_due INTEGER NOT NULL,            -- Amount in cents
    amount_paid INTEGER DEFAULT 0,          -- Amount paid in cents
    currency TEXT DEFAULT 'eur',
    invoice_pdf TEXT,                       -- URL to invoice PDF
    hosted_invoice_url TEXT,                -- URL to hosted invoice
    billing_period_start TIMESTAMPTZ,
    billing_period_end TIMESTAMPTZ,
    due_date TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add missing columns to restaurants table if they don't exist
DO $$ 
BEGIN
    -- Add subscription_plan column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_plan') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_plan TEXT DEFAULT 'free';
    END IF;
    
    -- Add subscription_status column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_status') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_status TEXT DEFAULT 'active';
    END IF;
    
    -- Add subscription_expires_at column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMPTZ;
    END IF;
    
    -- Add billing_cycle column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'billing_cycle') THEN
        ALTER TABLE restaurants ADD COLUMN billing_cycle TEXT;
    END IF;
    
    -- Add stripe_customer_id column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'stripe_customer_id') THEN
        ALTER TABLE restaurants ADD COLUMN stripe_customer_id TEXT;
    END IF;
    
    -- Add stripe_subscription_id column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'stripe_subscription_id') THEN
        ALTER TABLE restaurants ADD COLUMN stripe_subscription_id TEXT;
    END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stripe_customers_restaurant_id ON stripe_customers(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_customers_email ON stripe_customers(email);

CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_restaurant_id ON stripe_subscriptions(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_customer_id ON stripe_subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_status ON stripe_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_current_period_end ON stripe_subscriptions(current_period_end);

CREATE INDEX IF NOT EXISTS idx_subscription_history_restaurant_id ON subscription_history(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_subscription_history_event_type ON subscription_history(event_type);
CREATE INDEX IF NOT EXISTS idx_subscription_history_created_at ON subscription_history(created_at);

CREATE INDEX IF NOT EXISTS idx_stripe_invoices_restaurant_id ON stripe_invoices(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_invoices_customer_id ON stripe_invoices(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_stripe_invoices_subscription_id ON stripe_invoices(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_stripe_invoices_status ON stripe_invoices(status);

CREATE INDEX IF NOT EXISTS idx_restaurants_stripe_customer_id ON restaurants(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_restaurants_stripe_subscription_id ON restaurants(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_restaurants_subscription_plan ON restaurants(subscription_plan);
CREATE INDEX IF NOT EXISTS idx_restaurants_subscription_status ON restaurants(subscription_status);

-- Enable RLS on new tables
ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_invoices ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for stripe_customers
CREATE POLICY "Users can view their own stripe customer data" ON stripe_customers
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

-- Create RLS policies for stripe_subscriptions
CREATE POLICY "Users can view their own stripe subscription data" ON stripe_subscriptions
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

-- Create RLS policies for subscription_history
CREATE POLICY "Users can view their own subscription history" ON subscription_history
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

-- Create RLS policies for stripe_invoices
CREATE POLICY "Users can view their own stripe invoices" ON stripe_invoices
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

-- Grant necessary permissions for service role (for webhooks)
GRANT ALL ON stripe_customers TO service_role;
GRANT ALL ON stripe_subscriptions TO service_role;
GRANT ALL ON subscription_history TO service_role;
GRANT ALL ON stripe_invoices TO service_role;

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
DROP TRIGGER IF EXISTS update_stripe_customers_updated_at ON stripe_customers;
CREATE TRIGGER update_stripe_customers_updated_at
    BEFORE UPDATE ON stripe_customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_stripe_subscriptions_updated_at ON stripe_subscriptions;
CREATE TRIGGER update_stripe_subscriptions_updated_at
    BEFORE UPDATE ON stripe_subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_stripe_invoices_updated_at ON stripe_invoices;
CREATE TRIGGER update_stripe_invoices_updated_at
    BEFORE UPDATE ON stripe_invoices
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription plans if they don't exist
INSERT INTO subscription_plans (name, display_name, description, monthly_price, yearly_price, features, max_menu_items, max_staff_accounts, max_orders_per_month, stripe_monthly_price_id, stripe_yearly_price_id)
VALUES 
    ('free', 'Free Plan', 'Perfect for getting started', 0, 0, '["Basic menu management", "Up to 10 menu items", "Basic analytics"]', 10, 1, 100, NULL, NULL),
    ('standard', 'Standard Plan', 'Great for growing restaurants', 6900, 5520, '["Unlimited menu items", "Staff management", "Advanced analytics", "Online ordering", "QR code menus"]', -1, 5, 1000, 'price_1QZrGnP8ZjPQzjPQzjPQzjPQ', 'price_1QZrGnP8ZjPQzjPQzjPQzjPQ'),
    ('premium', 'Premium Plan', 'Full-featured solution', 12900, 10320, '["Everything in Standard", "Multi-location support", "Advanced reporting", "Custom branding", "Priority support", "API access"]', -1, -1, -1, 'price_1QZrGnP8ZjPQzjPQzjPQzjPQ', 'price_1QZrGnP8ZjPQzjPQzjPQzjPQ')
ON CONFLICT (name) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    description = EXCLUDED.description,
    monthly_price = EXCLUDED.monthly_price,
    yearly_price = EXCLUDED.yearly_price,
    features = EXCLUDED.features,
    max_menu_items = EXCLUDED.max_menu_items,
    max_staff_accounts = EXCLUDED.max_staff_accounts,
    max_orders_per_month = EXCLUDED.max_orders_per_month,
    stripe_monthly_price_id = EXCLUDED.stripe_monthly_price_id,
    stripe_yearly_price_id = EXCLUDED.stripe_yearly_price_id;

-- Success message
SELECT 'Stripe integration tables created successfully!' as message;
