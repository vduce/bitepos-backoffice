-- Create subscription plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '{}',
  limits JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, display_order) VALUES
('free', 'Free Plan', 'Perfect for small restaurants getting started', 0.00, 0.00, 
 '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": false, "staff_management": false, "advanced_analytics": false, "priority_support": false, "custom_branding": false}',
 '{"menu_items": 20, "menu_categories": 5, "staff_members": 1, "tables": 5, "orders_per_month": 50, "storage_mb": 100}', 1),

('pro', 'Pro Plan', 'Ideal for growing restaurants with advanced features', 29.99, 299.99,
 '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": false, "priority_support": true, "custom_branding": true}',
 '{"menu_items": 100, "menu_categories": 20, "staff_members": 10, "tables": 25, "orders_per_month": 500, "storage_mb": 1000}', 2),

('enterprise', 'Enterprise Plan', 'Complete solution for large restaurants and chains', 99.99, 999.99,
 '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "multi_location": true, "api_access": true}',
 '{"menu_items": -1, "menu_categories": -1, "staff_members": -1, "tables": -1, "orders_per_month": -1, "storage_mb": 10000}', 3)
ON CONFLICT (name) DO NOTHING;

-- Create subscription history table for tracking changes
CREATE TABLE IF NOT EXISTS subscription_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  old_plan VARCHAR(50),
  new_plan VARCHAR(50) NOT NULL,
  change_reason VARCHAR(100),
  changed_by UUID REFERENCES users(id),
  effective_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add subscription tracking columns to restaurants table if they don't exist
DO $$ 
BEGIN
  -- Add subscription_expires_at if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at') THEN
    ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days');
  END IF;
  
  -- Add billing_cycle if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'billing_cycle') THEN
    ALTER TABLE restaurants ADD COLUMN billing_cycle VARCHAR(20) DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly'));
  END IF;
END $$;

-- First clean up any invalid subscription_plan values
UPDATE restaurants 
SET subscription_plan = 'free'
WHERE subscription_plan IS NULL OR subscription_plan = '' OR subscription_plan NOT IN ('free', 'pro', 'enterprise');

-- Update existing restaurants to have proper subscription data
UPDATE restaurants 
SET 
  subscription_status = COALESCE(NULLIF(subscription_status, ''), 'active'),
  subscription_expires_at = COALESCE(subscription_expires_at, NOW() + INTERVAL '30 days'),
  billing_cycle = COALESCE(NULLIF(billing_cycle, ''), 'monthly')
WHERE subscription_plan IS NOT NULL;

-- Enable RLS on new tables
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create policies for subscription_plans (readable by all authenticated users)
DROP POLICY IF EXISTS "subscription_plans_select" ON subscription_plans;
CREATE POLICY "subscription_plans_select" ON subscription_plans FOR SELECT TO authenticated USING (true);

-- Create policies for subscription_history (restaurant owners can see their own history)
DROP POLICY IF EXISTS "subscription_history_select" ON subscription_history;
CREATE POLICY "subscription_history_select" ON subscription_history FOR SELECT TO authenticated 
USING (restaurant_id IN (SELECT restaurant_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "subscription_history_insert" ON subscription_history;
CREATE POLICY "subscription_history_insert" ON subscription_history FOR INSERT TO authenticated 
WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM users WHERE id = auth.uid()));
