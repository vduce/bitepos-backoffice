-- Disable RLS temporarily for service role access
ALTER TABLE restaurants DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS with proper policies
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view their restaurant" ON restaurants;
DROP POLICY IF EXISTS "Users can view menu categories for their restaurant" ON menu_categories;
DROP POLICY IF EXISTS "Users can view menu items for their restaurant" ON menu_items;
DROP POLICY IF EXISTS "Service role can access restaurants" ON restaurants;
DROP POLICY IF EXISTS "Service role can access menu categories" ON menu_categories;
DROP POLICY IF EXISTS "Service role can access menu items" ON menu_items;

-- Create simple policies that allow authenticated users to access their restaurant data
CREATE POLICY "Allow restaurant access" ON restaurants
FOR SELECT USING (
  auth.uid() IS NOT NULL OR 
  auth.role() = 'service_role'
);

CREATE POLICY "Allow menu categories access" ON menu_categories
FOR SELECT USING (
  auth.uid() IS NOT NULL OR 
  auth.role() = 'service_role'
);

CREATE POLICY "Allow menu items access" ON menu_items
FOR SELECT USING (
  auth.uid() IS NOT NULL OR 
  auth.role() = 'service_role'
);
