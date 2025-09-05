-- Create Stripe subscription system tables
-- This script sets up the complete database structure for Stripe subscriptions

-- First, let's add Stripe-related columns to existing tables
ALTER TABLE subscription_plans 
ADD COLUMN IF NOT EXISTS stripe_product_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS stripe_price_id_monthly VARCHAR(255),
ADD COLUMN IF NOT EXISTS stripe_price_id_yearly VARCHAR(255);

-- Add Stripe customer and subscription info to restaurants table
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) DEFAULT 'monthly';

-- Create stripe_customers table for better tracking
CREATE TABLE IF NOT EXISTS stripe_customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_customer_id VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_subscriptions table
CREATE TABLE IF NOT EXISTS stripe_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_subscription_id VARCHAR(255) NOT NULL UNIQUE,
    stripe_customer_id VARCHAR(255) NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    billing_cycle VARCHAR(20) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'EUR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_invoices table
CREATE TABLE IF NOT EXISTS stripe_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    stripe_invoice_id VARCHAR(255) NOT NULL UNIQUE,
    stripe_subscription_id VARCHAR(255),
    amount_paid DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'EUR',
    status VARCHAR(50) NOT NULL,
    invoice_pdf VARCHAR(500),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_webhook_events table for idempotency
CREATE TABLE IF NOT EXISTS stripe_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stripe_event_id VARCHAR(255) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update subscription_plans with Stripe product IDs (you'll need to update these with actual Stripe IDs)
UPDATE subscription_plans SET 
    stripe_product_id = CASE 
        WHEN name = 'free' THEN NULL
        WHEN name = 'standard' THEN 'prod_standard_placeholder'
        WHEN name = 'premium' THEN 'prod_premium_placeholder'
    END,
    stripe_price_id_monthly = CASE 
        WHEN name = 'free' THEN NULL
        WHEN name = 'standard' THEN 'price_standard_monthly_placeholder'
        WHEN name = 'premium' THEN 'price_premium_monthly_placeholder'
    END,
    stripe_price_id_yearly = CASE 
        WHEN name = 'free' THEN NULL
        WHEN name = 'standard' THEN 'price_standard_yearly_placeholder'
        WHEN name = 'premium' THEN 'price_premium_yearly_placeholder'
    END;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stripe_customers_restaurant_id ON stripe_customers(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_customers_stripe_id ON stripe_customers(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_restaurant_id ON stripe_subscriptions(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_stripe_id ON stripe_subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_stripe_invoices_restaurant_id ON stripe_invoices(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_stripe_webhook_events_stripe_id ON stripe_webhook_events(stripe_event_id);

-- Create RLS policies for new tables
ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_webhook_events ENABLE ROW LEVEL SECURITY;

-- RLS policies for stripe_customers
CREATE POLICY "Users can view their own stripe customers" ON stripe_customers
    FOR SELECT USING (
        restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    );

-- RLS policies for stripe_subscriptions
CREATE POLICY "Users can view their own stripe subscriptions" ON stripe_subscriptions
    FOR SELECT USING (
        restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    );

-- RLS policies for stripe_invoices
CREATE POLICY "Users can view their own stripe invoices" ON stripe_invoices
    FOR SELECT USING (
        restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    );

-- Webhook events don't need RLS as they're system-level
CREATE POLICY "Service role can manage webhook events" ON stripe_webhook_events
    FOR ALL USING (auth.role() = 'service_role');

-- Function to get current subscription status
CREATE OR REPLACE FUNCTION get_restaurant_subscription_status(restaurant_id_param UUID)
RETURNS TABLE (
    plan_name TEXT,
    status TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    billing_cycle TEXT,
    stripe_subscription_id TEXT,
    is_active BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.subscription_plan::TEXT,
        COALESCE(ss.status, 'active')::TEXT,
        COALESCE(ss.current_period_end, r.subscription_expires_at),
        COALESCE(ss.billing_cycle, r.billing_cycle, 'monthly')::TEXT,
        ss.stripe_subscription_id::TEXT,
        CASE 
            WHEN r.subscription_plan = 'free' THEN TRUE
            WHEN ss.status = 'active' AND ss.current_period_end > NOW() THEN TRUE
            ELSE FALSE
        END as is_active
    FROM restaurants r
    LEFT JOIN stripe_subscriptions ss ON r.id = ss.restaurant_id AND ss.status = 'active'
    WHERE r.id = restaurant_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update subscription from webhook
CREATE OR REPLACE FUNCTION update_subscription_from_webhook(
    stripe_subscription_id_param TEXT,
    status_param TEXT,
    current_period_start_param TIMESTAMP WITH TIME ZONE,
    current_period_end_param TIMESTAMP WITH TIME ZONE,
    plan_name_param TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    restaurant_id_var UUID;
BEGIN
    -- Get restaurant_id from stripe_subscriptions
    SELECT restaurant_id INTO restaurant_id_var
    FROM stripe_subscriptions 
    WHERE stripe_subscription_id = stripe_subscription_id_param;
    
    IF restaurant_id_var IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Update stripe_subscriptions table
    UPDATE stripe_subscriptions 
    SET 
        status = status_param,
        current_period_start = current_period_start_param,
        current_period_end = current_period_end_param,
        plan_name = COALESCE(plan_name_param, plan_name),
        updated_at = NOW()
    WHERE stripe_subscription_id = stripe_subscription_id_param;
    
    -- Update restaurants table
    UPDATE restaurants 
    SET 
        subscription_status = status_param,
        subscription_expires_at = current_period_end_param,
        subscription_plan = COALESCE(plan_name_param, subscription_plan),
        updated_at = NOW()
    WHERE id = restaurant_id_var;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT SELECT ON subscription_plans TO authenticated;
GRANT SELECT ON stripe_customers TO authenticated;
GRANT SELECT ON stripe_subscriptions TO authenticated;
GRANT SELECT ON stripe_invoices TO authenticated;

-- Grant service role permissions for webhooks
GRANT ALL ON stripe_customers TO service_role;
GRANT ALL ON stripe_subscriptions TO service_role;
GRANT ALL ON stripe_invoices TO service_role;
GRANT ALL ON stripe_webhook_events TO service_role;
GRANT ALL ON restaurants TO service_role;
GRANT ALL ON subscription_history TO service_role;

COMMIT;
