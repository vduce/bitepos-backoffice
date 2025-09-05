-- Enhanced Multi-Tenant SaaS Database Structure for GastroHub
-- This ensures proper tenant isolation and scalability

-- Drop existing foreign key constraints to modify structure
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_restaurant_id_fkey;
ALTER TABLE restaurant_tables DROP CONSTRAINT IF EXISTS restaurant_tables_restaurant_id_fkey;
ALTER TABLE menu_categories DROP CONSTRAINT IF EXISTS menu_categories_restaurant_id_fkey;
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_restaurant_id_fkey;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_restaurant_id_fkey;
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE subscription_payments DROP CONSTRAINT IF EXISTS subscription_payments_restaurant_id_fkey;

-- Add proper multi-tenant constraints and indexes
-- Ensure restaurant_id is NOT NULL for all tenant-specific tables
ALTER TABLE users ALTER COLUMN restaurant_id SET NOT NULL;
ALTER TABLE restaurant_tables ALTER COLUMN restaurant_id SET NOT NULL;
ALTER TABLE menu_categories ALTER COLUMN restaurant_id SET NOT NULL;
ALTER TABLE menu_items ALTER COLUMN restaurant_id SET NOT NULL;
ALTER TABLE orders ALTER COLUMN restaurant_id SET NOT NULL;
ALTER TABLE subscription_payments ALTER COLUMN restaurant_id SET NOT NULL;

-- Re-add foreign key constraints with CASCADE for proper cleanup
ALTER TABLE users 
ADD CONSTRAINT users_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE restaurant_tables 
ADD CONSTRAINT restaurant_tables_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE menu_categories 
ADD CONSTRAINT menu_categories_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE menu_items 
ADD CONSTRAINT menu_items_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE orders 
ADD CONSTRAINT orders_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE subscription_payments 
ADD CONSTRAINT subscription_payments_restaurant_id_fkey 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

-- Add composite indexes for better multi-tenant query performance
CREATE INDEX IF NOT EXISTS idx_users_restaurant_tenant ON users(restaurant_id, email);
CREATE INDEX IF NOT EXISTS idx_menu_categories_restaurant_tenant ON menu_categories(restaurant_id, is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_tenant ON menu_items(restaurant_id, category_id, is_available);
CREATE INDEX IF NOT EXISTS idx_restaurant_tables_restaurant_tenant ON restaurant_tables(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_tenant ON orders(restaurant_id, status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_date ON orders(restaurant_id, created_at);

-- Add Row Level Security (RLS) for multi-tenant data isolation
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_payments ENABLE ROW LEVEL SECURITY;

-- Add tenant-aware functions
CREATE OR REPLACE FUNCTION set_current_restaurant_id(restaurant_uuid uuid)
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_restaurant_id', restaurant_uuid::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current restaurant context
CREATE OR REPLACE FUNCTION get_current_restaurant_id()
RETURNS uuid AS $$
BEGIN
  RETURN current_setting('app.current_restaurant_id', true)::uuid;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop any existing RLS policies to avoid conflicts
DROP POLICY IF EXISTS restaurant_isolation_policy ON restaurants;
DROP POLICY IF EXISTS users_isolation_policy ON users;
DROP POLICY IF EXISTS tables_isolation_policy ON restaurant_tables;
DROP POLICY IF EXISTS categories_isolation_policy ON menu_categories;
DROP POLICY IF EXISTS menu_items_isolation_policy ON menu_items;
DROP POLICY IF EXISTS orders_isolation_policy ON orders;
DROP POLICY IF EXISTS order_items_isolation_policy ON order_items;
DROP POLICY IF EXISTS payments_isolation_policy ON subscription_payments;

-- Add restaurant subdomain support for SaaS
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS subdomain VARCHAR(50);
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS custom_domain VARCHAR(255);
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS plan_limits JSONB DEFAULT '{}';

-- Drop existing subdomain index if it exists
DROP INDEX IF EXISTS idx_restaurants_subdomain;

-- Update restaurants with unique subdomains for existing data
DO $$
DECLARE
    restaurant_record RECORD;
    base_subdomain TEXT;
    final_subdomain TEXT;
    counter INTEGER;
BEGIN
    FOR restaurant_record IN SELECT id, name FROM restaurants WHERE subdomain IS NULL LOOP
        -- Generate base subdomain
        base_subdomain := LOWER(REGEXP_REPLACE(restaurant_record.name, '[^a-zA-Z0-9]', '', 'g'));
        
        -- Ensure it's not empty
        IF base_subdomain = '' OR base_subdomain IS NULL THEN
            base_subdomain := 'restaurant';
        END IF;
        
        -- Check if subdomain already exists and make it unique
        final_subdomain := base_subdomain;
        counter := 1;
        
        WHILE EXISTS (SELECT 1 FROM restaurants WHERE subdomain = final_subdomain) LOOP
            final_subdomain := base_subdomain || counter::text;
            counter := counter + 1;
        END LOOP;
        
        -- Update the restaurant with unique subdomain
        UPDATE restaurants 
        SET subdomain = final_subdomain 
        WHERE id = restaurant_record.id;
    END LOOP;
END $$;

-- Now create the unique constraint for subdomain
CREATE UNIQUE INDEX idx_restaurants_subdomain ON restaurants(subdomain) WHERE subdomain IS NOT NULL;

-- Add audit trail for SaaS compliance
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id UUID,
    action VARCHAR(20) NOT NULL, -- INSERT, UPDATE, DELETE
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_restaurant ON audit_logs(restaurant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON audit_logs(table_name, action, created_at);

-- Add subscription and billing enhancements for SaaS
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS billing_email VARCHAR(255);
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS billing_address JSONB;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255);
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS subscription_item_id VARCHAR(255);
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS current_period_start TIMESTAMP WITH TIME ZONE;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMP WITH TIME ZONE;

-- Add usage tracking for SaaS billing
CREATE TABLE IF NOT EXISTS usage_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    metric_name VARCHAR(50) NOT NULL, -- orders_count, menu_items_count, staff_count, etc.
    metric_value INTEGER NOT NULL DEFAULT 0,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(restaurant_id, metric_name, period_start)
);

CREATE INDEX IF NOT EXISTS idx_usage_metrics_restaurant ON usage_metrics(restaurant_id, period_start);
CREATE INDEX IF NOT EXISTS idx_usage_metrics_period ON usage_metrics(period_start, period_end);

-- Add plan limits enforcement
CREATE TABLE IF NOT EXISTS plan_features (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_name VARCHAR(50) NOT NULL,
    feature_name VARCHAR(50) NOT NULL,
    feature_limit INTEGER, -- NULL means unlimited
    is_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(plan_name, feature_name)
);

-- Insert default plan features
INSERT INTO plan_features (plan_name, feature_name, feature_limit, is_enabled) VALUES
('free', 'menu_items', 50, true),
('free', 'staff_members', 3, true),
('free', 'tables', 10, true),
('free', 'orders_per_month', 100, true),
('free', 'analytics', NULL, false),
('free', 'custom_domain', NULL, false),

('silver', 'menu_items', 200, true),
('silver', 'staff_members', 10, true),
('silver', 'tables', 50, true),
('silver', 'orders_per_month', 1000, true),
('silver', 'analytics', NULL, true),
('silver', 'custom_domain', NULL, false),

('gold', 'menu_items', NULL, true),
('gold', 'staff_members', NULL, true),
('gold', 'tables', NULL, true),
('gold', 'orders_per_month', NULL, true),
('gold', 'analytics', NULL, true),
('gold', 'custom_domain', NULL, true)
ON CONFLICT (plan_name, feature_name) DO NOTHING;

-- Function to check plan limits
CREATE OR REPLACE FUNCTION check_plan_limit(
    p_restaurant_id UUID,
    p_feature_name VARCHAR(50),
    p_current_count INTEGER DEFAULT 0
)
RETURNS BOOLEAN AS $$
DECLARE
    restaurant_plan VARCHAR(50);
    feature_limit INTEGER;
BEGIN
    -- Get restaurant's current plan
    SELECT subscription_plan INTO restaurant_plan
    FROM restaurants
    WHERE id = p_restaurant_id;
    
    -- Get feature limit for the plan
    SELECT pf.feature_limit INTO feature_limit
    FROM plan_features pf
    WHERE pf.plan_name = restaurant_plan
    AND pf.feature_name = p_feature_name
    AND pf.is_enabled = true;
    
    -- If no limit found or limit is NULL (unlimited), return true
    IF feature_limit IS NULL THEN
        RETURN true;
    END IF;
    
    -- Check if current count is within limit
    RETURN p_current_count < feature_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add webhook endpoints for SaaS integrations
CREATE TABLE IF NOT EXISTS webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    endpoint_url VARCHAR(500) NOT NULL,
    events TEXT[] NOT NULL, -- Array of event types to listen for
    secret_key VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_endpoints_restaurant ON webhook_endpoints(restaurant_id, is_active);

-- Add API keys for restaurant integrations
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    key_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(255) NOT NULL UNIQUE,
    permissions TEXT[] NOT NULL DEFAULT '{}', -- Array of permissions
    last_used_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_restaurant ON api_keys(restaurant_id, is_active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(api_key) WHERE is_active = true;

-- Update existing data to ensure consistency
UPDATE restaurants SET is_active = true WHERE is_active IS NULL;
UPDATE restaurants SET plan_limits = '{}' WHERE plan_limits IS NULL;

-- Add triggers for updated_at timestamps on new tables (only if they don't exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_webhook_endpoints_updated_at') THEN
        CREATE TRIGGER update_webhook_endpoints_updated_at 
        BEFORE UPDATE ON webhook_endpoints 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_api_keys_updated_at') THEN
        CREATE TRIGGER update_api_keys_updated_at 
        BEFORE UPDATE ON api_keys 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Final verification query
SELECT 
    'Multi-tenant structure verification' as check_type,
    COUNT(*) as restaurant_count,
    (SELECT COUNT(*) FROM users WHERE restaurant_id IS NOT NULL) as users_with_restaurant,
    (SELECT COUNT(*) FROM menu_categories WHERE restaurant_id IS NOT NULL) as categories_with_restaurant,
    (SELECT COUNT(*) FROM menu_items WHERE restaurant_id IS NOT NULL) as items_with_restaurant,
    (SELECT COUNT(DISTINCT subdomain) FROM restaurants WHERE subdomain IS NOT NULL) as unique_subdomains
FROM restaurants;
