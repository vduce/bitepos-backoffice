-- Create subscription plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '{}',
  restrictions JSONB NOT NULL DEFAULT '{}',
  is_popular BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create restaurant subscriptions table
CREATE TABLE IF NOT EXISTS restaurant_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  plan_name VARCHAR(50) REFERENCES subscription_plans(name),
  status VARCHAR(20) DEFAULT 'active',
  billing_cycle VARCHAR(20) DEFAULT 'monthly',
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  current_period_end TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '1 month',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(restaurant_id)
);

-- Create subscription history table
CREATE TABLE IF NOT EXISTS subscription_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  from_plan VARCHAR(50),
  to_plan VARCHAR(50) NOT NULL,
  action VARCHAR(20) NOT NULL,
  amount DECIMAL(10,2) DEFAULT 0,
  billing_cycle VARCHAR(20) DEFAULT 'monthly',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, is_popular, display_order) VALUES
('free', 'Free Plan', 'Perfect for getting started with basic restaurant management', 0.00, 0.00, '{
  "basic_menu_management": true,
  "qr_code_generation": true,
  "basic_order_management": true,
  "basic_analytics": true,
  "email_support": true,
  "mobile_responsive": true,
  "basic_reporting": true,
  "custom_domain": false,
  "seo_optimization": false,
  "reservation_system": false,
  "custom_branding": false,
  "data_export": false,
  "data_import": false,
  "advanced_analytics": false,
  "priority_support": false,
  "api_access": false,
  "multi_location": false,
  "custom_themes": false,
  "social_media_integration": false,
  "email_marketing": false,
  "loyalty_program": false,
  "inventory_management": false,
  "white_label": false,
  "dedicated_support": false,
  "custom_integrations": false
}', false, 1),

('starter', 'Starter Plan', 'Enhanced features for growing restaurants with custom branding and SEO', 29.99, 299.99, '{
  "basic_menu_management": true,
  "qr_code_generation": true,
  "basic_order_management": true,
  "basic_analytics": true,
  "email_support": true,
  "mobile_responsive": true,
  "basic_reporting": true,
  "custom_domain": true,
  "seo_optimization": true,
  "reservation_system": true,
  "custom_branding": true,
  "data_export": true,
  "data_import": false,
  "advanced_analytics": true,
  "priority_support": true,
  "api_access": false,
  "multi_location": false,
  "custom_themes": true,
  "social_media_integration": true,
  "email_marketing": false,
  "loyalty_program": false,
  "inventory_management": false,
  "white_label": false,
  "dedicated_support": false,
  "custom_integrations": false
}', true, 2),

('enterprise', 'Enterprise Plan', 'Complete solution with all features for large restaurant chains and franchises', 99.99, 999.99, '{
  "basic_menu_management": true,
  "qr_code_generation": true,
  "basic_order_management": true,
  "basic_analytics": true,
  "email_support": true,
  "mobile_responsive": true,
  "basic_reporting": true,
  "custom_domain": true,
  "seo_optimization": true,
  "reservation_system": true,
  "custom_branding": true,
  "data_export": true,
  "data_import": true,
  "advanced_analytics": true,
  "priority_support": true,
  "api_access": true,
  "multi_location": true,
  "custom_themes": true,
  "social_media_integration": true,
  "email_marketing": true,
  "loyalty_program": true,
  "inventory_management": true,
  "white_label": true,
  "dedicated_support": true,
  "custom_integrations": true
}', false, 3)

ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  price_monthly = EXCLUDED.price_monthly,
  price_yearly = EXCLUDED.price_yearly,
  features = EXCLUDED.features,
  is_popular = EXCLUDED.is_popular,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

-- Assign free plan to all existing restaurants
INSERT INTO restaurant_subscriptions (restaurant_id, plan_name, status, billing_cycle, current_period_start, current_period_end)
SELECT 
  id,
  'free',
  'active',
  'monthly',
  NOW(),
  NOW() + INTERVAL '1 year'
FROM restaurants
WHERE id NOT IN (SELECT restaurant_id FROM restaurant_subscriptions WHERE restaurant_id IS NOT NULL)
ON CONFLICT (restaurant_id) DO NOTHING;

-- Enable RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans (public read access)
CREATE POLICY "subscription_plans_select_policy" ON subscription_plans FOR SELECT USING (true);

-- RLS Policies for restaurant_subscriptions
CREATE POLICY "restaurant_subscriptions_select_policy" ON restaurant_subscriptions FOR SELECT 
USING (
  restaurant_id IN (
    SELECT r.id FROM restaurants r 
    JOIN users u ON r.owner_id = u.id 
    WHERE u.email = auth.jwt() ->> 'email'
  )
);

CREATE POLICY "restaurant_subscriptions_update_policy" ON restaurant_subscriptions FOR UPDATE 
USING (
  restaurant_id IN (
    SELECT r.id FROM restaurants r 
    JOIN users u ON r.owner_id = u.id 
    WHERE u.email = auth.jwt() ->> 'email'
  )
);

CREATE POLICY "restaurant_subscriptions_insert_policy" ON restaurant_subscriptions FOR INSERT 
WITH CHECK (
  restaurant_id IN (
    SELECT r.id FROM restaurants r 
    JOIN users u ON r.owner_id = u.id 
    WHERE u.email = auth.jwt() ->> 'email'
  )
);

-- RLS Policies for subscription_history
CREATE POLICY "subscription_history_select_policy" ON subscription_history FOR SELECT 
USING (
  restaurant_id IN (
    SELECT r.id FROM restaurants r 
    JOIN users u ON r.owner_id = u.id 
    WHERE u.email = auth.jwt() ->> 'email'
  )
);

CREATE POLICY "subscription_history_insert_policy" ON subscription_history FOR INSERT 
WITH CHECK (
  restaurant_id IN (
    SELECT r.id FROM restaurants r 
    JOIN users u ON r.owner_id = u.id 
    WHERE u.email = auth.jwt() ->> 'email'
  )
);
