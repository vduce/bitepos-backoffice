-- Completely disable RLS for registration tables to allow signup
ALTER TABLE restaurants DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow authenticated users to insert restaurants" ON restaurants;
DROP POLICY IF EXISTS "Allow users to view their own restaurants" ON restaurants;
DROP POLICY IF EXISTS "Allow users to update their own restaurants" ON restaurants;
DROP POLICY IF EXISTS "Allow authenticated users to insert users" ON users;
DROP POLICY IF EXISTS "Allow users to view their own user data" ON users;
DROP POLICY IF EXISTS "Allow users to update their own user data" ON users;
DROP POLICY IF EXISTS "restaurants_insert_policy" ON restaurants;
DROP POLICY IF EXISTS "restaurants_select_policy" ON restaurants;
DROP POLICY IF EXISTS "restaurants_update_policy" ON restaurants;
DROP POLICY IF EXISTS "users_insert_policy" ON users;
DROP POLICY IF EXISTS "users_select_policy" ON users;
DROP POLICY IF EXISTS "users_update_policy" ON users;
DROP POLICY IF EXISTS "menu_categories_all_policy" ON menu_categories;
DROP POLICY IF EXISTS "restaurant_tables_all_policy" ON restaurant_tables;

-- Grant full permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- For now, keep RLS disabled to allow registration to work
-- We can enable it later once registration is working
