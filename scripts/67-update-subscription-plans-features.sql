-- Update subscription plans with comprehensive features and limits
-- This script updates the existing subscription plans with the requested features

-- First, let's update the Free plan
UPDATE subscription_plans 
SET 
  features = '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": false,
    "email_support": true,
    "chat_support": false,
    "priority_support": false,
    "dedicated_support": false,
    "table_reservations": false,
    "custom_domain": false,
    "api_access": false,
    "multi_location": false
  }',
  limits = '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": 10,
    "max_chef_accounts": 0,
    "support_response_time": "24-48 hours",
    "support_type": "Email only"
  }',
  description = 'Perfect for small restaurants getting started'
WHERE name = 'free';

-- Update the Starter plan
UPDATE subscription_plans 
SET 
  features = '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": true,
    "email_support": true,
    "chat_support": true,
    "priority_support": false,
    "dedicated_support": false,
    "table_reservations": true,
    "custom_domain": true,
    "api_access": false,
    "multi_location": false
  }',
  limits = '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": 25,
    "max_chef_accounts": 2,
    "support_response_time": "12 hours",
    "support_type": "Email + Chat"
  }',
  description = 'Great for growing restaurants with more features'
WHERE name = 'starter';

-- Update the Enterprise plan
UPDATE subscription_plans 
SET 
  features = '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": true,
    "email_support": true,
    "chat_support": true,
    "priority_support": true,
    "dedicated_support": true,
    "table_reservations": true,
    "custom_domain": true,
    "api_access": true,
    "multi_location": true
  }',
  limits = '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": -1,
    "max_chef_accounts": -1,
    "support_response_time": "Priority",
    "support_type": "Dedicated Support"
  }',
  description = 'Complete solution for large restaurants and chains'
WHERE name = 'enterprise';

-- If plans don't exist, create them
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order, is_active)
SELECT 'free', 'Free', 'Perfect for small restaurants getting started', 0, 0,
  '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": false,
    "email_support": true,
    "chat_support": false,
    "priority_support": false,
    "dedicated_support": false,
    "table_reservations": false,
    "custom_domain": false,
    "api_access": false,
    "multi_location": false
  }',
  '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": 10,
    "max_chef_accounts": 0,
    "support_response_time": "24-48 hours",
    "support_type": "Email only"
  }',
  false, 1, true
WHERE NOT EXISTS (SELECT 1 FROM subscription_plans WHERE name = 'free');

INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order, is_active)
SELECT 'starter', 'Starter', 'Great for growing restaurants with more features', 29.99, 299.99,
  '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": true,
    "email_support": true,
    "chat_support": true,
    "priority_support": false,
    "dedicated_support": false,
    "table_reservations": true,
    "custom_domain": true,
    "api_access": false,
    "multi_location": false
  }',
  '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": 25,
    "max_chef_accounts": 2,
    "support_response_time": "12 hours",
    "support_type": "Email + Chat"
  }',
  true, 2, true
WHERE NOT EXISTS (SELECT 1 FROM subscription_plans WHERE name = 'starter');

INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, is_popular, display_order, is_active)
SELECT 'enterprise', 'Enterprise', 'Complete solution for large restaurants and chains', 99.99, 999.99,
  '{
    "menu_management": true,
    "unlimited_menu_items": true,
    "unlimited_tables": true,
    "unlimited_qr_codes": true,
    "unlimited_orders": true,
    "staff_accounts": true,
    "chef_accounts": true,
    "email_support": true,
    "chat_support": true,
    "priority_support": true,
    "dedicated_support": true,
    "table_reservations": true,
    "custom_domain": true,
    "api_access": true,
    "multi_location": true
  }',
  '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": -1,
    "max_chef_accounts": -1,
    "support_response_time": "Priority",
    "support_type": "Dedicated Support"
  }',
  false, 3, true
WHERE NOT EXISTS (SELECT 1 FROM subscription_plans WHERE name = 'enterprise');

-- Verify the updates
SELECT name, display_name, features, limits FROM subscription_plans ORDER BY display_order;
