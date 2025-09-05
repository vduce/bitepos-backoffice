-- Drop existing subscription tables completely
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription history table
CREATE TABLE subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL,
    amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    billing_cycle VARCHAR(10) NOT NULL DEFAULT 'monthly',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add subscription columns to restaurants table
ALTER TABLE restaurants 
DROP COLUMN IF EXISTS subscription_plan,
DROP COLUMN IF EXISTS subscription_status,
DROP COLUMN IF EXISTS subscription_expires_at,
DROP COLUMN IF EXISTS billing_cycle;

ALTER TABLE restaurants 
ADD COLUMN subscription_plan VARCHAR(50) DEFAULT 'free',
ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'active',
ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '1 year'),
ADD COLUMN billing_cycle VARCHAR(10) DEFAULT 'monthly';

-- Insert subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order) VALUES
('free', 'Free Plan', 'Perfect for getting started', 0.00, 0.00, 
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": false, "advanced_analytics": false, "priority_support": false, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 50, "max_orders_per_month": 100, "max_staff_accounts": 2, "max_tables": 10}',
 false, 1),

('starter', 'Starter Plan', 'Great for growing restaurants', 29.99, 299.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": false, "multi_location": false}',
 '{"max_menu_items": 200, "max_orders_per_month": 1000, "max_staff_accounts": 10, "max_tables": 50}',
 true, 2),

('enterprise', 'Enterprise Plan', 'Complete solution for large restaurants', 99.99, 999.99,
 '{"menu_management": true, "qr_codes": true, "basic_orders": true, "basic_analytics": true, "email_support": true, "custom_domain": true, "advanced_analytics": true, "priority_support": true, "api_access": true, "multi_location": true}',
 '{"max_menu_items": -1, "max_orders_per_month": -1, "max_staff_accounts": -1, "max_tables": -1}',
 false, 3);

-- Update existing restaurants
UPDATE restaurants 
SET subscription_plan = 'free', 
    subscription_status = 'active',
    subscription_expires_at = NOW() + INTERVAL '1 year',
    billing_cycle = 'monthly'
WHERE subscription_plan IS NULL OR subscription_plan = '';

-- Disable RLS temporarily to avoid issues
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history DISABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT ALL ON subscription_plans TO authenticated;
GRANT ALL ON subscription_history TO authenticated;
