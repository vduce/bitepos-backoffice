-- Drop existing subscription tables and recreate with proper structure
DROP TABLE IF EXISTS subscription_history CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create subscription plans table
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
    features JSONB NOT NULL DEFAULT '{}',
    limits JSONB NOT NULL DEFAULT '{}',
    is_popular BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription history table
CREATE TABLE subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('subscribe', 'upgrade', 'downgrade', 'cancel')),
    amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    billing_cycle VARCHAR(10) NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add subscription columns to restaurants table if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_plan') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_plan VARCHAR(50) DEFAULT 'free';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_status') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'active';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'billing_cycle') THEN
        ALTER TABLE restaurants ADD COLUMN billing_cycle VARCHAR(10) DEFAULT 'monthly';
    END IF;
END $$;

-- Insert subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order) VALUES
('free', 'Free Plan', 'Perfect for getting started with basic restaurant management', 0.00, 0.00, 
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": false, "advanced_analytics": false, "priority_support": false, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 50, "max_orders_per_month": 100, "max_staff_accounts": 2, "max_tables": 10, "storage_mb": 100}',
 false, 1),

('starter', 'Starter Plan', 'Great for small to medium restaurants with growing needs', 29.99, 299.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 200, "max_orders_per_month": 1000, "max_staff_accounts": 10, "max_tables": 50, "storage_mb": 1000}',
 true, 2),

('enterprise', 'Enterprise Plan', 'Complete solution for large restaurants and chains', 99.99, 999.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": true, "multi_location": true}',
 '{"max_menu_items": -1, "max_orders_per_month": -1, "max_staff_accounts": -1, "max_tables": -1, "storage_mb": -1}',
 false, 3);

-- Update existing restaurants to have free plan if null
UPDATE restaurants 
SET subscription_plan = 'free', 
    subscription_status = 'active',
    subscription_expires_at = NOW() + INTERVAL '1 year'
WHERE subscription_plan IS NULL OR subscription_plan = '';

-- Create function to get subscription status
CREATE OR REPLACE FUNCTION get_subscription_status(restaurant_id_param UUID)
RETURNS TABLE (
    plan_name VARCHAR(50),
    status VARCHAR(20),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_expired BOOLEAN,
    features JSONB,
    limits JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.subscription_plan,
        r.subscription_status,
        r.subscription_expires_at,
        CASE 
            WHEN r.subscription_expires_at < NOW() THEN TRUE
            ELSE FALSE
        END as is_expired,
        sp.features,
        sp.limits
    FROM restaurants r
    LEFT JOIN subscription_plans sp ON r.subscription_plan = sp.name
    WHERE r.id = restaurant_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check subscription limits
CREATE OR REPLACE FUNCTION check_subscription_limit(
    restaurant_id_param UUID,
    limit_type TEXT,
    current_count INTEGER DEFAULT 1
)
RETURNS BOOLEAN AS $$
DECLARE
    plan_limits JSONB;
    limit_value INTEGER;
BEGIN
    -- Get the plan limits for the restaurant
    SELECT sp.limits INTO plan_limits
    FROM restaurants r
    JOIN subscription_plans sp ON r.subscription_plan = sp.name
    WHERE r.id = restaurant_id_param;
    
    -- If no limits found, deny access
    IF plan_limits IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Get the specific limit value
    limit_value := (plan_limits ->> limit_type)::INTEGER;
    
    -- If limit is -1, it means unlimited
    IF limit_value = -1 THEN
        RETURN TRUE;
    END IF;
    
    -- Check if current count is within limit
    RETURN current_count <= limit_value;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on new tables
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for subscription_plans (readable by all authenticated users)
CREATE POLICY "subscription_plans_select" ON subscription_plans
    FOR SELECT TO authenticated
    USING (true);

-- Create RLS policies for subscription_history (only own restaurant's history)
CREATE POLICY "subscription_history_select" ON subscription_history
    FOR SELECT TO authenticated
    USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            WHERE r.owner_id = auth.uid()
        )
    );

CREATE POLICY "subscription_history_insert" ON subscription_history
    FOR INSERT TO authenticated
    WITH CHECK (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            WHERE r.owner_id = auth.uid()
        )
    );

-- Grant necessary permissions
GRANT SELECT ON subscription_plans TO authenticated;
GRANT SELECT, INSERT ON subscription_history TO authenticated;
GRANT EXECUTE ON FUNCTION get_subscription_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION check_subscription_limit(UUID, TEXT, INTEGER) TO authenticated;
