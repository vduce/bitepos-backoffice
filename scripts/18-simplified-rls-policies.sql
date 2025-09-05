-- Simplified RLS policies for authenticated users only
-- Fix the RLS policies to work with Supabase auth properly

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can insert own data" ON users;
DROP POLICY IF EXISTS "Allow user creation during signup" ON users;
DROP POLICY IF EXISTS "Authenticated users can view own data" ON users;
DROP POLICY IF EXISTS "Authenticated users can update own data" ON users;
DROP POLICY IF EXISTS "Authenticated users can insert own data" ON users;

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users table policies - using auth.uid() which returns the authenticated user's ID
CREATE POLICY "Users can view own data" ON users
    FOR SELECT 
    TO authenticated 
    USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own data" ON users
    FOR UPDATE 
    TO authenticated 
    USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert own data" ON users
    FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid()::text = id::text);

-- Restaurants table policies
DROP POLICY IF EXISTS "Restaurant owners can view own restaurant" ON restaurants;
DROP POLICY IF EXISTS "Restaurant owners can update own restaurant" ON restaurants;
DROP POLICY IF EXISTS "Restaurant owners can insert restaurant" ON restaurants;

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can view own restaurant" ON restaurants
    FOR SELECT 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id::text = auth.uid()::text 
            AND users.restaurant_id = restaurants.id
        )
    );

CREATE POLICY "Restaurant owners can update own restaurant" ON restaurants
    FOR UPDATE 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id::text = auth.uid()::text 
            AND users.restaurant_id = restaurants.id
        )
    );

CREATE POLICY "Authenticated users can insert restaurant" ON restaurants
    FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

-- Menu categories policies
DROP POLICY IF EXISTS "Restaurant owners can manage menu categories" ON menu_categories;

ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage menu categories" ON menu_categories
    FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id::text = auth.uid()::text 
            AND users.restaurant_id = menu_categories.restaurant_id
        )
    );

-- Restaurant tables policies
DROP POLICY IF EXISTS "Restaurant owners can manage tables" ON restaurant_tables;

ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage tables" ON restaurant_tables
    FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id::text = auth.uid()::text 
            AND users.restaurant_id = restaurant_tables.restaurant_id
        )
    );

-- Menu items policies
DROP POLICY IF EXISTS "Restaurant owners can manage menu items" ON menu_items;

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage menu items" ON menu_items
    FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users u
            JOIN menu_categories mc ON mc.id = menu_items.category_id
            WHERE u.id::text = auth.uid()::text 
            AND u.restaurant_id = mc.restaurant_id
        )
    );

-- Orders policies
DROP POLICY IF EXISTS "Restaurant owners can manage orders" ON orders;

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage orders" ON orders
    FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id::text = auth.uid()::text 
            AND users.restaurant_id = orders.restaurant_id
        )
    );

-- Order items policies
DROP POLICY IF EXISTS "Restaurant owners can manage order items" ON order_items;

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage order items" ON order_items
    FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM users u
            JOIN orders o ON o.id = order_items.order_id
            WHERE u.id::text = auth.uid()::text 
            AND u.restaurant_id = o.restaurant_id
        )
    );

-- Verify policies are created
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
