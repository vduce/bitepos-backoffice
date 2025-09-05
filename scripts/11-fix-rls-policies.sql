-- Fix Row Level Security policies to allow proper signup flow
-- This script addresses the RLS policy issues that prevent restaurant creation during signup

-- First, let's drop the existing restrictive policies
DROP POLICY IF EXISTS "Users can view own restaurant data" ON restaurants;
DROP POLICY IF EXISTS "Users can update own restaurant data" ON restaurants;
DROP POLICY IF EXISTS "Users can insert own restaurant data" ON restaurants;
DROP POLICY IF EXISTS "Users can view own user data" ON users;
DROP POLICY IF EXISTS "Users can update own user data" ON users;
DROP POLICY IF EXISTS "Users can insert own user data" ON users;

-- Create more permissive policies for restaurants table
CREATE POLICY "Allow authenticated users to insert restaurants"
ON restaurants FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow users to view their own restaurants"
ON restaurants FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

CREATE POLICY "Allow users to update their own restaurants"
ON restaurants FOR UPDATE
TO authenticated
USING (
  id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
)
WITH CHECK (
  id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

-- Create policies for users table
CREATE POLICY "Allow authenticated users to insert users"
ON users FOR INSERT
TO authenticated
WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY "Allow users to view their own user data"
ON users FOR SELECT
TO authenticated
USING (auth_user_id = auth.uid());

CREATE POLICY "Allow users to update their own user data"
ON users FOR UPDATE
TO authenticated
USING (auth_user_id = auth.uid())
WITH CHECK (auth_user_id = auth.uid());

-- Create policies for menu_categories table
CREATE POLICY "Allow users to manage their restaurant's menu categories"
ON menu_categories FOR ALL
TO authenticated
USING (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
)
WITH CHECK (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

-- Create policies for menu_items table
CREATE POLICY "Allow users to manage their restaurant's menu items"
ON menu_items FOR ALL
TO authenticated
USING (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
)
WITH CHECK (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

-- Create policies for restaurant_tables table
CREATE POLICY "Allow users to manage their restaurant's tables"
ON restaurant_tables FOR ALL
TO authenticated
USING (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
)
WITH CHECK (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

-- Create policies for orders table
CREATE POLICY "Allow users to manage their restaurant's orders"
ON orders FOR ALL
TO authenticated
USING (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
)
WITH CHECK (
  restaurant_id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE auth_user_id = auth.uid()
  )
);

-- Create policies for order_items table
CREATE POLICY "Allow users to manage their restaurant's order items"
ON order_items FOR ALL
TO authenticated
USING (
  order_id IN (
    SELECT id FROM orders 
    WHERE restaurant_id IN (
      SELECT restaurant_id 
      FROM users 
      WHERE auth_user_id = auth.uid()
    )
  )
)
WITH CHECK (
  order_id IN (
    SELECT id FROM orders 
    WHERE restaurant_id IN (
      SELECT restaurant_id 
      FROM users 
      WHERE auth_user_id = auth.uid()
    )
  )
);

-- Verify RLS is enabled on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Create a function to help with signup process
CREATE OR REPLACE FUNCTION create_restaurant_and_user(
  p_restaurant_name TEXT,
  p_restaurant_email TEXT,
  p_subdomain TEXT,
  p_user_email TEXT,
  p_first_name TEXT DEFAULT NULL,
  p_last_name TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_restaurant_id UUID;
  v_user_id UUID;
  v_result JSON;
BEGIN
  -- Create restaurant
  INSERT INTO restaurants (
    name, 
    email, 
    subdomain, 
    country, 
    subscription_plan, 
    subscription_status, 
    primary_color, 
    secondary_color, 
    is_active,
    plan_limits
  ) VALUES (
    p_restaurant_name,
    p_restaurant_email,
    p_subdomain,
    'US',
    'free',
    'active',
    '#3B82F6',
    '#1E40AF',
    true,
    '{"menu_items": 50, "staff_members": 3, "tables": 10, "orders_per_month": 100, "storage_mb": 100}'::jsonb
  ) RETURNING id INTO v_restaurant_id;

  -- Create user
  INSERT INTO users (
    restaurant_id,
    auth_user_id,
    email,
    first_name,
    last_name,
    role,
    is_active,
    email_verified
  ) VALUES (
    v_restaurant_id,
    auth.uid(),
    p_user_email,
    p_first_name,
    p_last_name,
    'restaurant_owner',
    true,
    true
  ) RETURNING id INTO v_user_id;

  -- Create default menu categories
  INSERT INTO menu_categories (restaurant_id, name, category_type, display_order, is_active) VALUES
    (v_restaurant_id, 'Appetizers', 'food', 1, true),
    (v_restaurant_id, 'Main Courses', 'food', 2, true),
    (v_restaurant_id, 'Desserts', 'food', 3, true),
    (v_restaurant_id, 'Beverages', 'drink', 4, true);

  -- Create default tables
  INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity, is_active) VALUES
    (v_restaurant_id, '1', 'Table 1', 4, true),
    (v_restaurant_id, '2', 'Table 2', 4, true),
    (v_restaurant_id, '3', 'Table 3', 6, true),
    (v_restaurant_id, '4', 'Table 4', 2, true);

  -- Return success result
  v_result := json_build_object(
    'success', true,
    'restaurant_id', v_restaurant_id,
    'user_id', v_user_id,
    'message', 'Restaurant and user created successfully'
  );

  RETURN v_result;

EXCEPTION WHEN OTHERS THEN
  -- Return error result
  v_result := json_build_object(
    'success', false,
    'error', SQLERRM,
    'message', 'Failed to create restaurant and user'
  );
  
  RETURN v_result;
END;
$$;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION create_restaurant_and_user TO authenticated;

COMMIT;
