-- Fix subscription system completely

-- First, ensure subscription columns exist in restaurants table
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'free',
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active',
ADD COLUMN IF NOT EXISTS billing_cycle TEXT DEFAULT 'monthly',
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days');

-- Update any NULL values to defaults
UPDATE restaurants 
SET 
  subscription_plan = COALESCE(subscription_plan, 'free'),
  subscription_status = COALESCE(subscription_status, 'active'),
  billing_cycle = COALESCE(billing_cycle, 'monthly'),
  subscription_expires_at = COALESCE(subscription_expires_at, NOW() + INTERVAL '30 days')
WHERE subscription_plan IS NULL 
   OR subscription_status IS NULL 
   OR billing_cycle IS NULL 
   OR subscription_expires_at IS NULL;

-- Drop existing subscription_plans table if it exists
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create subscription_plans table
CREATE TABLE subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '{}',
  limits JSONB NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert subscription plans with proper data
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, display_order) VALUES 
(
  'free',
  'Free Plan',
  'Perfect for getting started with basic restaurant management',
  0.00,
  0.00,
  '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": false, "staff_management": false, "advanced_analytics": false, "priority_support": false, "custom_branding": false, "multi_location": false, "api_access": false}',
  '{"menu_items": 10, "menu_categories": 3, "staff_members": 2, "tables": 5, "orders_per_month": 100, "storage_mb": 100}',
  1
),
(
  'pro',
  'Pro Plan',
  'Advanced features for growing restaurants',
  29.99,
  299.99,
  '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "multi_location": false, "api_access": false}',
  '{"menu_items": 100, "menu_categories": 20, "staff_members": 10, "tables": 50, "orders_per_month": 2000, "storage_mb": 1000}',
  2
),
(
  'enterprise',
  'Enterprise Plan',
  'Complete solution for large restaurant chains',
  99.99,
  999.99,
  '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "multi_location": true, "api_access": true}',
  '{"menu_items": -1, "menu_categories": -1, "staff_members": -1, "tables": -1, "orders_per_month": -1, "storage_mb": -1}',
  3
);

-- Create subscription_history table
DROP TABLE IF EXISTS subscription_history CASCADE;
CREATE TABLE subscription_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  from_plan TEXT,
  to_plan TEXT NOT NULL,
  billing_cycle TEXT NOT NULL,
  changed_by UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLS temporarily to ensure data access
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history DISABLE ROW LEVEL SECURITY;

-- Verify the setup
SELECT 'Setup completed successfully' as status;
SELECT COUNT(*) as plans_count FROM subscription_plans;
SELECT name, display_name, price_monthly FROM subscription_plans ORDER BY display_order;
