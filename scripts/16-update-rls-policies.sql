-- Update RLS policies to be more restrictive for main tables
-- since we're now using temp table for signup

-- Ensure RLS is enabled on all main tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;

-- Drop existing policies that might be too permissive
DROP POLICY IF EXISTS "Allow authenticated users full access" ON restaurants;
DROP POLICY IF EXISTS "Allow authenticated users full access" ON users;
DROP POLICY IF EXISTS "Allow authenticated users full access" ON menu_categories;
DROP POLICY IF EXISTS "Allow authenticated users full access" ON restaurant_tables;

-- Restaurants table policies
DROP POLICY IF EXISTS "Users can read own restaurant" ON restaurants;
DROP POLICY IF EXISTS "Users can insert own restaurant" ON restaurants;
DROP POLICY IF EXISTS "Users can update own restaurant" ON restaurants;

CREATE POLICY "Users can read own restaurant" ON restaurants
  FOR SELECT TO authenticated
  USING (
    id IN (
      SELECT restaurant_id FROM users WHERE email = auth.email()
    )
  );

CREATE POLICY "Users can insert own restaurant" ON restaurants
  FOR INSERT TO authenticated
  WITH CHECK (
    email = auth.email()
  );

CREATE POLICY "Users can update own restaurant" ON restaurants
  FOR UPDATE TO authenticated
  USING (
    id IN (
      SELECT restaurant_id FROM users WHERE email = auth.email()
    )
  );

-- Users table policies
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can insert own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;

CREATE POLICY "Users can read own data" ON users
  FOR SELECT TO authenticated
  USING (email = auth.email());

CREATE POLICY "Users can insert own data" ON users
  FOR INSERT TO authenticated
  WITH CHECK (email = auth.email());

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE TO authenticated
  USING (email = auth.email());

-- Menu categories policies
DROP POLICY IF EXISTS "Users can manage own restaurant menu categories" ON menu_categories;
CREATE POLICY "Users can manage own restaurant menu categories" ON menu_categories
  FOR ALL TO authenticated
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE email = auth.email()
    )
  );

-- Restaurant tables policies
DROP POLICY IF EXISTS "Users can manage own restaurant tables" ON restaurant_tables;
CREATE POLICY "Users can manage own restaurant tables" ON restaurant_tables
  FOR ALL TO authenticated
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE email = auth.email()
    )
  );

-- Menu items policies (if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'menu_items') THEN
    EXECUTE 'ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Users can manage own restaurant menu items" ON menu_items';
    EXECUTE 'CREATE POLICY "Users can manage own restaurant menu items" ON menu_items
      FOR ALL TO authenticated
      USING (
        restaurant_id IN (
          SELECT restaurant_id FROM users WHERE email = auth.email()
        )
      )';
  END IF;
END $$;

-- Orders policies (if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orders') THEN
    EXECUTE 'ALTER TABLE orders ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Users can manage own restaurant orders" ON orders';
    EXECUTE 'CREATE POLICY "Users can manage own restaurant orders" ON orders
      FOR ALL TO authenticated
      USING (
        restaurant_id IN (
          SELECT restaurant_id FROM users WHERE email = auth.email()
        )
      )';
  END IF;
END $$;

-- Verify policies are created
SELECT schemaname, tablename, policyname, roles, cmd 
FROM pg_policies 
WHERE tablename IN ('restaurants', 'users', 'menu_categories', 'restaurant_tables')
ORDER BY tablename, policyname;
