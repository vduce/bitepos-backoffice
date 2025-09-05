-- Check if subscription_plans table exists and has data
SELECT 
  'Table exists' as status,
  COUNT(*) as total_plans,
  COUNT(CASE WHEN active = true THEN 1 END) as active_plans
FROM subscription_plans;

-- If no data, create sample subscription plans
INSERT INTO subscription_plans (
  name, 
  display_name, 
  description, 
  price_monthly, 
  price_yearly, 
  features, 
  limits, 
  active, 
  is_popular, 
  display_order,
  created_at,
  updated_at
) VALUES 
(
  'free',
  'Free',
  'Perfect for getting started with basic restaurant management',
  0.00,
  0.00,
  '{
    "menu_management": true,
    "unlimited_menu_items": false,
    "unlimited_tables": false,
    "unlimited_qr_codes": false,
    "unlimited_orders": false,
    "staff_accounts": false,
    "chef_accounts": false,
    "email_support": true,
    "chat_support": false,
    "priority_support": false,
    "dedicated_support": false,
    "table_reservations": false,
    "custom_domain": false,
    "api_access": false,
    "multi_location": false
  }'::jsonb,
  '{
    "max_menu_items": 10,
    "max_tables": 3,
    "max_qr_codes": 3,
    "max_orders_per_month": 50,
    "max_staff_accounts": 1,
    "max_chef_accounts": 1,
    "support_response_time": "48 hours",
    "support_type": "Email"
  }'::jsonb,
  true,
  false,
  1,
  NOW(),
  NOW()
),
(
  'standard',
  'Standard',
  'Everything you need to run a successful restaurant',
  29.99,
  287.90,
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
    "custom_domain": false,
    "api_access": false,
    "multi_location": false
  }'::jsonb,
  '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": 10,
    "max_chef_accounts": 5,
    "support_response_time": "12 hours",
    "support_type": "Email + Chat"
  }'::jsonb,
  true,
  true,
  2,
  NOW(),
  NOW()
),
(
  'premium',
  'Premium',
  'Advanced features for growing restaurant chains',
  79.99,
  767.90,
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
  }'::jsonb,
  '{
    "max_menu_items": -1,
    "max_tables": -1,
    "max_qr_codes": -1,
    "max_orders_per_month": -1,
    "max_staff_accounts": -1,
    "max_chef_accounts": -1,
    "support_response_time": "2 hours",
    "support_type": "Priority + Dedicated"
  }'::jsonb,
  true,
  false,
  3,
  NOW(),
  NOW()
)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  price_monthly = EXCLUDED.price_monthly,
  price_yearly = EXCLUDED.price_yearly,
  features = EXCLUDED.features,
  limits = EXCLUDED.limits,
  active = EXCLUDED.active,
  is_popular = EXCLUDED.is_popular,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

-- Verify the data was inserted
SELECT 
  name,
  display_name,
  price_monthly,
  price_yearly,
  active,
  is_popular,
  display_order
FROM subscription_plans 
WHERE active = true
ORDER BY display_order;
