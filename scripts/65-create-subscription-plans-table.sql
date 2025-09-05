-- Create subscription_plans table if it doesn't exist
CREATE TABLE IF NOT EXISTS subscription_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) DEFAULT 0.00,
    price_yearly DECIMAL(10,2) DEFAULT 0.00,
    features JSONB DEFAULT '{}',
    limits JSONB DEFAULT '{}',
    is_popular BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default subscription plans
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
 false, 3)

ON CONFLICT (name) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    description = EXCLUDED.description,
    price_monthly = EXCLUDED.price_monthly,
    price_yearly = EXCLUDED.price_yearly,
    features = EXCLUDED.features,
    limits = EXCLUDED.limits,
    is_popular = EXCLUDED.is_popular,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Enable RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (anyone can view subscription plans)
CREATE POLICY "Public read access for subscription plans" ON subscription_plans
    FOR SELECT USING (is_active = true);

-- Create policy for admin access (service role can do everything)
CREATE POLICY "Admin access for subscription plans" ON subscription_plans
    FOR ALL USING (auth.role() = 'service_role');

-- Create subscription_history table if it doesn't exist
CREATE TABLE IF NOT EXISTS subscription_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL, -- 'subscribe', 'upgrade', 'downgrade', 'cancel'
    amount DECIMAL(10,2) DEFAULT 0.00,
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- 'monthly' or 'yearly'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for subscription_history
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create policy for restaurant owners to see their own history
CREATE POLICY "Restaurant owners can view their subscription history" ON subscription_history
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON u.restaurant_id = r.id
            WHERE u.id = auth.uid()
        )
    );

-- Create policy for service role to manage all subscription history
CREATE POLICY "Service role can manage subscription history" ON subscription_history
    FOR ALL USING (auth.role() = 'service_role');

-- Add subscription fields to restaurants table if they don't exist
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
        ALTER TABLE restaurants ADD COLUMN billing_cycle VARCHAR(20) DEFAULT 'monthly';
    END IF;
END $$;

-- Update existing restaurants to have free plan
UPDATE restaurants 
SET subscription_plan = 'free', 
    subscription_status = 'active',
    subscription_expires_at = NOW() + INTERVAL '1 year'
WHERE subscription_plan IS NULL OR subscription_plan = '';

COMMIT;
