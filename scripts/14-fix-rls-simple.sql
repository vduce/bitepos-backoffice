-- Fix RLS policies to allow signup flow
-- The key insight: during signup, user is authenticated but not yet in our users table

-- Drop all existing policies first
DROP POLICY IF EXISTS "restaurants_insert_policy" ON restaurants;
DROP POLICY IF EXISTS "restaurants_select_policy" ON restaurants;
DROP POLICY IF EXISTS "restaurants_update_policy" ON restaurants;
DROP POLICY IF EXISTS "restaurants_delete_policy" ON restaurants;
DROP POLICY IF EXISTS "users_insert_policy" ON users;
DROP POLICY IF EXISTS "users_select_policy" ON users;
DROP POLICY IF EXISTS "users_update_policy" ON users;
DROP POLICY IF EXISTS "users_delete_policy" ON users;
DROP POLICY IF EXISTS "menu_categories_all_policy" ON menu_categories;
DROP POLICY IF EXISTS "restaurant_tables_all_policy" ON restaurant_tables;
DROP POLICY IF EXISTS "restaurants_policy" ON restaurants;
DROP POLICY IF EXISTS "users_policy" ON users;
DROP POLICY IF EXISTS "menu_categories_policy" ON menu_categories;
DROP POLICY IF EXISTS "restaurant_tables_policy" ON restaurant_tables;
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON restaurants;
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON users;
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON menu_categories;
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON restaurant_tables;

-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;

-- Create policies that allow authenticated users to do everything
-- This handles the signup flow where user is authenticated but not yet in users table

-- Restaurants: Allow authenticated users to create and manage restaurants
CREATE POLICY "restaurants_all_authenticated" ON restaurants
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Users: Allow authenticated users to create and manage user records
CREATE POLICY "users_all_authenticated" ON users
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Menu Categories: Allow authenticated users to manage categories
CREATE POLICY "menu_categories_all_authenticated" ON menu_categories
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Restaurant Tables: Allow authenticated users to manage tables
CREATE POLICY "restaurant_tables_all_authenticated" ON restaurant_tables
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Verify the policies were created
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('restaurants', 'users', 'menu_categories', 'restaurant_tables')
ORDER BY tablename, policyname;
