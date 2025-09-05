-- Complete fix for subscription system
-- This will create everything needed for the subscription page to work

-- First, drop and recreate subscription_plans table to ensure clean state
DROP TABLE IF EXISTS subscription_plans CASCADE;

-- Create subscription_plans table with proper structure
CREATE TABLE subscription_plans (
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

-- Disable RLS on subscription_plans (public data)
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;

-- Insert subscription plans with complete data
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, display_order) VALUES
(
    'free',
    'Free Plan',
    'Perfect for getting started with basic restaurant management',
    0,
    0,
    '{
        "menu_management": true,
        "basic_orders": true,
        "qr_codes": true,
        "basic_analytics": false,
        "staff_management": false,
        "advanced_analytics": false,
        "priority_support": false,
        "custom_branding": false,
        "multi_location": false,
        "api_access": false
    }',
    '{
        "menu_items": 20,
        "menu_categories": 5,
        "staff_members": 1,
        "tables": 10,
        "orders_per_month": 100,
        "storage_mb": 100
    }',
    1
),
(
    'pro',
    'Pro Plan',
    'Advanced features for growing restaurants',
    29,
    290,
    '{
        "menu_management": true,
        "basic_orders": true,
        "qr_codes": true,
        "basic_analytics": true,
        "staff_management": true,
        "advanced_analytics": true,
        "priority_support": true,
        "custom_branding": true,
        "multi_location": false,
        "api_access": false
    }',
    '{
        "menu_items": 200,
        "menu_categories": 20,
        "staff_members": 10,
        "tables": 50,
        "orders_per_month": 2000,
        "storage_mb": 1000
    }',
    2
),
(
    'enterprise',
    'Enterprise Plan',
    'Complete solution for large restaurant chains',
    99,
    990,
    '{
        "menu_management": true,
        "basic_orders": true,
        "qr_codes": true,
        "basic_analytics": true,
        "staff_management": true,
        "advanced_analytics": true,
        "priority_support": true,
        "custom_branding": true,
        "multi_location": true,
        "api_access": true
    }',
    '{
        "menu_items": -1,
        "menu_categories": -1,
        "staff_members": -1,
        "tables": -1,
        "orders_per_month": -1,
        "storage_mb": -1
    }',
    3
);

-- Ensure restaurants table has subscription columns
DO $$
BEGIN
    -- Add subscription_plan column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'subscription_plan'
    ) THEN
        ALTER TABLE restaurants ADD COLUMN subscription_plan VARCHAR(50) DEFAULT 'free';
    END IF;

    -- Add subscription_status column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'subscription_status'
    ) THEN
        ALTER TABLE restaurants ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'active';
    END IF;

    -- Add subscription_expires_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'subscription_expires_at'
    ) THEN
        ALTER TABLE restaurants ADD COLUMN subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days');
    END IF;

    -- Add billing_cycle column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'billing_cycle'
    ) THEN
        ALTER TABLE restaurants ADD COLUMN billing_cycle VARCHAR(20) DEFAULT 'monthly';
    END IF;
END $$;

-- Update any NULL values in restaurants table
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

-- Create subscription_history table if it doesn't exist
CREATE TABLE IF NOT EXISTS subscription_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    from_plan VARCHAR(50),
    to_plan VARCHAR(50),
    billing_cycle VARCHAR(20),
    changed_by UUID,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on subscription_history
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Create policy for subscription_history
DROP POLICY IF EXISTS "Users can view their restaurant subscription history" ON subscription_history;
CREATE POLICY "Users can view their restaurant subscription history" ON subscription_history
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    );

-- Grant necessary permissions
GRANT SELECT ON subscription_plans TO authenticated;
GRANT SELECT ON subscription_plans TO anon;

-- Verify the setup
SELECT 'Subscription plans created:' as status, COUNT(*) as count FROM subscription_plans;
SELECT 'Restaurants with subscription data:' as status, COUNT(*) as count FROM restaurants WHERE subscription_plan IS NOT NULL;
