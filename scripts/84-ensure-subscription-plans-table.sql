-- Check if subscription_plans table exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscription_plans') THEN
        -- Create the subscription_plans table
        CREATE TABLE subscription_plans (
            id SERIAL PRIMARY KEY,
            name VARCHAR(50) NOT NULL UNIQUE,
            display_name VARCHAR(100) NOT NULL,
            description TEXT,
            price_monthly DECIMAL(10,2) NOT NULL,
            price_yearly DECIMAL(10,2) NOT NULL,
            features JSONB DEFAULT '[]'::jsonb,
            active BOOLEAN DEFAULT true,
            display_order INTEGER DEFAULT 0,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Enable RLS
        ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

        -- Create policy to allow public read access to active plans
        CREATE POLICY "Allow public read access to active subscription plans" ON subscription_plans
            FOR SELECT USING (active = true);

        -- Grant necessary permissions
        GRANT SELECT ON subscription_plans TO anon;
        GRANT SELECT ON subscription_plans TO authenticated;

        RAISE NOTICE 'Created subscription_plans table with RLS policies';
    ELSE
        RAISE NOTICE 'subscription_plans table already exists';
    END IF;
END
$$;

-- Ensure the table has the correct data
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, active, display_order) 
VALUES
('free', 'Free Plan', 'Perfect for getting started', 0.00, 0.00, '["Basic menu management", "Up to 10 menu items", "QR code generation", "Basic analytics"]'::jsonb, true, 1),
('standard', 'Standard Plan', 'Great for small to medium restaurants', 69.00, 662.40, '["Unlimited menu items", "Staff management", "Order management", "Advanced analytics", "Custom branding", "Email support"]'::jsonb, true, 2),
('premium', 'Premium Plan', 'Perfect for large restaurants and chains', 99.00, 950.40, '["Everything in Standard", "Multi-location support", "Advanced reporting", "API access", "Priority support", "Custom integrations", "White-label solution"]'::jsonb, true, 3)
ON CONFLICT (name) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    description = EXCLUDED.description,
    price_monthly = EXCLUDED.price_monthly,
    price_yearly = EXCLUDED.price_yearly,
    features = EXCLUDED.features,
    active = EXCLUDED.active,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();
