-- Drop existing tables and recreate them cleanly
DROP TABLE IF EXISTS subscription_history CASCADE;
DROP TABLE IF EXISTS user_subscriptions CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create subscription_plans table
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    features JSONB NOT NULL DEFAULT '{}',
    limits JSONB NOT NULL DEFAULT '{}',
    is_popular BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_subscriptions table
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    restaurant_id UUID,
    plan_name VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    billing_cycle VARCHAR(20) DEFAULT 'monthly',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription_history table
CREATE TABLE subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    restaurant_id UUID,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL,
    amount DECIMAL(10,2) DEFAULT 0.00,
    billing_cycle VARCHAR(20) DEFAULT 'monthly',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for now to avoid permission issues
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history DISABLE ROW LEVEL SECURITY;

-- Insert subscription plans with Euro pricing
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order) VALUES
('free', 'Free Plan', 'Perfect for getting started with your restaurant', 0.00, 0.00, 
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": false, "advanced_analytics": false, "priority_support": false, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 50, "max_orders_per_month": 100, "max_staff_accounts": 2, "max_tables": 10}',
 false, 1),

('starter', 'Starter Plan', 'Great for growing restaurants with more features', 29.99, 299.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 200, "max_orders_per_month": 1000, "max_staff_accounts": 10, "max_tables": 50}',
 true, 2),

('enterprise', 'Enterprise Plan', 'Complete solution for large restaurants and chains', 99.99, 999.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": true, "multi_location": true}',
 '{"max_menu_items": -1, "max_orders_per_month": -1, "max_staff_accounts": -1, "max_tables": -1}',
 false, 3);

-- Grant permissions
GRANT ALL ON subscription_plans TO anon, authenticated;
GRANT ALL ON user_subscriptions TO anon, authenticated;
GRANT ALL ON subscription_history TO anon, authenticated;

-- Create indexes for better performance
CREATE INDEX idx_subscription_plans_name ON subscription_plans(name);
CREATE INDEX idx_subscription_plans_display_order ON subscription_plans(display_order);
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_restaurant_id ON user_subscriptions(restaurant_id);
CREATE INDEX idx_subscription_history_user_id ON subscription_history(user_id);

-- Insert a default free subscription for existing users (optional)
-- This will help with testing
DO $$
DECLARE
    user_record RECORD;
BEGIN
    FOR user_record IN SELECT id FROM users LIMIT 5 LOOP
        INSERT INTO user_subscriptions (user_id, plan_name, status, billing_cycle, expires_at)
        VALUES (user_record.id, 'free', 'active', 'monthly', NOW() + INTERVAL '1 year')
        ON CONFLICT DO NOTHING;
    END LOOP;
END $$;

-- Verify the data
SELECT 'Subscription plans created:' as status, count(*) as count FROM subscription_plans;
SELECT 'User subscriptions created:' as status, count(*) as count FROM user_subscriptions;
