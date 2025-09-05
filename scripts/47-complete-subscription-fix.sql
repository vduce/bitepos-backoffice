-- Complete subscription system fix - removes enum constraints and creates working system

-- Step 1: Drop any existing enum types that might be causing issues
DROP TYPE IF EXISTS subscription_plan CASCADE;
DROP TYPE IF EXISTS subscription_status CASCADE;

-- Step 2: Update restaurants table to use TEXT instead of enum
DO $$
BEGIN
    -- Change subscription_plan to TEXT if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_plan') THEN
        ALTER TABLE restaurants ALTER COLUMN subscription_plan TYPE TEXT;
    ELSE
        ALTER TABLE restaurants ADD COLUMN subscription_plan TEXT DEFAULT 'free';
    END IF;
    
    -- Change subscription_status to TEXT if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_status') THEN
        ALTER TABLE restaurants ALTER COLUMN subscription_status TYPE TEXT;
    ELSE
        ALTER TABLE restaurants ADD COLUMN subscription_status TEXT DEFAULT 'active';
    END IF;
    
    -- Add other subscription columns if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at') THEN
        ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'billing_cycle') THEN
        ALTER TABLE restaurants ADD COLUMN billing_cycle TEXT DEFAULT 'monthly';
    END IF;
END $$;

-- Step 3: Clean up any invalid data
UPDATE restaurants 
SET subscription_plan = 'free' 
WHERE subscription_plan IS NULL 
   OR subscription_plan = '' 
   OR TRIM(subscription_plan) = '';

UPDATE restaurants 
SET subscription_status = 'active' 
WHERE subscription_status IS NULL 
   OR subscription_status = '' 
   OR TRIM(subscription_status) = '';

UPDATE restaurants 
SET billing_cycle = 'monthly' 
WHERE billing_cycle IS NULL 
   OR billing_cycle = '' 
   OR TRIM(billing_cycle) = '';

-- Step 4: Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
    features JSONB NOT NULL DEFAULT '{}',
    limits JSONB NOT NULL DEFAULT '{}',
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 5: Create subscription_history table
CREATE TABLE IF NOT EXISTS subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan TEXT,
    to_plan TEXT NOT NULL,
    billing_cycle TEXT NOT NULL DEFAULT 'monthly',
    changed_by UUID REFERENCES users(id),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notes TEXT
);

-- Step 6: Insert subscription plans (use ON CONFLICT to update existing)
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, display_order)
VALUES 
    ('free', 'Free Plan', 'Perfect for getting started with basic restaurant management', 0, 0, 
     '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": false, "staff_management": false, "advanced_analytics": false, "priority_support": false, "custom_branding": false, "multi_location": false, "api_access": false}',
     '{"menu_items": 10, "menu_categories": 3, "staff_members": 2, "tables": 5, "orders_per_month": 100, "storage_mb": 100}', 1),
    ('pro', 'Pro Plan', 'Advanced features for growing restaurants', 29.99, 299.99,
     '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "multi_location": false, "api_access": false}',
     '{"menu_items": 100, "menu_categories": 20, "staff_members": 10, "tables": 50, "orders_per_month": 1000, "storage_mb": 1000}', 2),
    ('enterprise', 'Enterprise Plan', 'Complete solution for large restaurant chains', 99.99, 999.99,
     '{"menu_management": true, "basic_orders": true, "qr_codes": true, "basic_analytics": true, "staff_management": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "multi_location": true, "api_access": true}',
     '{"menu_items": -1, "menu_categories": -1, "staff_members": -1, "tables": -1, "orders_per_month": -1, "storage_mb": 10000}', 3)
ON CONFLICT (name) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    description = EXCLUDED.description,
    price_monthly = EXCLUDED.price_monthly,
    price_yearly = EXCLUDED.price_yearly,
    features = EXCLUDED.features,
    limits = EXCLUDED.limits,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Step 7: Enable RLS on new tables
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Step 8: Create RLS policies
DROP POLICY IF EXISTS "subscription_plans_read" ON subscription_plans;
CREATE POLICY "subscription_plans_read" ON subscription_plans FOR SELECT USING (true);

DROP POLICY IF EXISTS "subscription_history_read" ON subscription_history;
CREATE POLICY "subscription_history_read" ON subscription_history FOR SELECT 
USING (
    restaurant_id IN (
        SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
);

DROP POLICY IF EXISTS "subscription_history_insert" ON subscription_history;
CREATE POLICY "subscription_history_insert" ON subscription_history FOR INSERT 
WITH CHECK (
    restaurant_id IN (
        SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
);

-- Step 9: Verification queries
SELECT 'Subscription system setup completed successfully!' as status;
SELECT COUNT(*) as subscription_plans_created FROM subscription_plans;
SELECT COUNT(*) as restaurants_updated FROM restaurants WHERE subscription_plan IS NOT NULL;
