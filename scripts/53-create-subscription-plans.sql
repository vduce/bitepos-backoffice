-- Create subscription_plans table if it doesn't exist
CREATE TABLE IF NOT EXISTS subscription_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
    features JSONB DEFAULT '{}',
    limits JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Remove RLS if it exists
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;

-- Clear existing data
DELETE FROM subscription_plans;

-- Insert basic plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, display_order) VALUES
('free', 'Free Plan', 'Basic restaurant management', 0, 0, 
 '{"menu_management": true, "basic_orders": true, "qr_codes": true}',
 '{"menu_items": 20, "tables": 10, "staff_members": 1}', 1),
('pro', 'Pro Plan', 'Advanced features for growing restaurants', 29, 290,
 '{"menu_management": true, "basic_orders": true, "qr_codes": true, "staff_management": true, "analytics": true}',
 '{"menu_items": 200, "tables": 50, "staff_members": 10}', 2),
('enterprise', 'Enterprise Plan', 'Complete solution for large restaurants', 99, 990,
 '{"menu_management": true, "basic_orders": true, "qr_codes": true, "staff_management": true, "analytics": true, "api_access": true}',
 '{"menu_items": -1, "tables": -1, "staff_members": -1}', 3);

-- Add subscription columns to restaurants if they don't exist
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS subscription_plan VARCHAR(50) DEFAULT 'free',
ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(20) DEFAULT 'active',
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days'),
ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) DEFAULT 'monthly';

-- Update any NULL values
UPDATE restaurants 
SET 
    subscription_plan = 'free',
    subscription_status = 'active',
    subscription_expires_at = NOW() + INTERVAL '30 days',
    billing_cycle = 'monthly'
WHERE 
    subscription_plan IS NULL 
    OR subscription_status IS NULL 
    OR subscription_expires_at IS NULL 
    OR billing_cycle IS NULL;
