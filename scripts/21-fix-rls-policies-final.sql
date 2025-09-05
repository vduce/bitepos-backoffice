-- Fix RLS policies to resolve signup and user creation issues
-- This script will create proper policies that work with Supabase auth

-- First, let's check current policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('users', 'restaurants', 'menu_categories', 'menu_items', 'restaurant_tables', 'orders', 'order_items')
ORDER BY tablename, policyname;

-- Fix RLS policies for all tables
-- This ensures proper multi-tenant access control

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Restaurant owners can view restaurant data" ON restaurants;
DROP POLICY IF EXISTS "Restaurant owners can update restaurant data" ON restaurants;
DROP POLICY IF EXISTS "Restaurant members can view menu categories" ON menu_categories;
DROP POLICY IF EXISTS "Restaurant members can manage menu categories" ON menu_categories;
DROP POLICY IF EXISTS "Restaurant members can view menu items" ON menu_items;
DROP POLICY IF EXISTS "Restaurant members can manage menu items" ON menu_items;
DROP POLICY IF EXISTS "Restaurant members can view tables" ON restaurant_tables;
DROP POLICY IF EXISTS "Restaurant members can manage tables" ON restaurant_tables;
DROP POLICY IF EXISTS "Restaurant members can view orders" ON orders;
DROP POLICY IF EXISTS "Restaurant members can manage orders" ON orders;
DROP POLICY IF EXISTS "Restaurant members can view order items" ON order_items;
DROP POLICY IF EXISTS "Restaurant members can manage order items" ON order_items;

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own data" ON users
    FOR ALL USING (auth.uid() = id);

-- Restaurants table policies
CREATE POLICY "Restaurant owners can manage restaurant data" ON restaurants
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.restaurant_id = restaurants.id
        )
    );

-- Menu categories policies
CREATE POLICY "Restaurant members can manage menu categories" ON menu_categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.restaurant_id = menu_categories.restaurant_id
        )
    );

-- Menu items policies
CREATE POLICY "Restaurant members can manage menu items" ON menu_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.restaurant_id = menu_items.restaurant_id
        )
    );

-- Restaurant tables policies
CREATE POLICY "Restaurant members can manage tables" ON restaurant_tables
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.restaurant_id = restaurant_tables.restaurant_id
        )
    );

-- Orders policies
CREATE POLICY "Restaurant members can manage orders" ON orders
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.restaurant_id = orders.restaurant_id
        )
    );

-- Order items policies
CREATE POLICY "Restaurant members can manage order items" ON order_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM orders 
            JOIN users ON users.id = auth.uid() 
            WHERE orders.id = order_items.order_id 
            AND users.restaurant_id = orders.restaurant_id
        )
    );

-- Verify policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

-- Grant necessary permissions
GRANT ALL ON users TO authenticated;
GRANT ALL ON restaurants TO authenticated;
GRANT ALL ON menu_categories TO authenticated;
GRANT ALL ON menu_items TO authenticated;
GRANT ALL ON restaurant_tables TO authenticated;
GRANT ALL ON orders TO authenticated;
GRANT ALL ON order_items TO authenticated;

-- Show final policy status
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
AND tablename IN ('users', 'restaurants', 'menu_categories', 'menu_items', 'restaurant_tables', 'orders', 'order_items')
ORDER BY tablename, policyname;

SELECT 'RLS policies updated successfully' as result;
