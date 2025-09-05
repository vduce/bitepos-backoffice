-- Drop existing tables if they exist
DROP TABLE IF EXISTS subscription_history CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create subscription_plans table
CREATE TABLE subscription_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) DEFAULT 0.00,
    price_yearly DECIMAL(10,2) DEFAULT 0.00,
    features JSONB DEFAULT '{}',
    limits JSONB DEFAULT '{}',
    is_popular BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription_history table
CREATE TABLE subscription_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50) NOT NULL,
    action VARCHAR(20) DEFAULT 'upgrade',
    amount DECIMAL(10,2) DEFAULT 0.00,
    billing_cycle VARCHAR(20) DEFAULT 'monthly',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add subscription columns to restaurants table if they don't exist
DO $$ 
BEGIN
    -- Add subscription_plan column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_plan') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_plan VARCHAR(50) DEFAULT 'free';
    END IF;
    
    -- Add subscription_status column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_status') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'active';
    END IF;
    
    -- Add subscription_expires_at column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days');
    END IF;
    
    -- Add billing_cycle column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'billing_cycle') THEN
        ALTER TABLE restaurants ADD COLUMN billing_cycle VARCHAR(20) DEFAULT 'monthly';
    END IF;
END $$;

-- Insert subscription plans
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

-- Enable RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for subscription_plans (public read access)
CREATE POLICY "subscription_plans_select_policy" ON subscription_plans FOR SELECT USING (true);

-- Create RLS policies for subscription_history (users can only see their own restaurant's history)
CREATE POLICY "subscription_history_select_policy" ON subscription_history FOR SELECT 
USING (
    restaurant_id IN (
        SELECT id FROM restaurants WHERE owner_id = auth.uid()
    )
);

CREATE POLICY "subscription_history_insert_policy" ON subscription_history FOR INSERT 
WITH CHECK (
    restaurant_id IN (
        SELECT id FROM restaurants WHERE owner_id = auth.uid()
    )
);

-- Grant necessary permissions
GRANT SELECT ON subscription_plans TO anon, authenticated;
GRANT SELECT, INSERT ON subscription_history TO authenticated;
GRANT UPDATE ON restaurants TO authenticated;

-- Update existing restaurants to have default subscription
UPDATE restaurants SET 
    subscription_plan = 'free',
    subscription_status = 'active',
    subscription_expires_at = NOW() + INTERVAL '30 days',
    billing_cycle = 'monthly'
WHERE subscription_plan IS NULL;
