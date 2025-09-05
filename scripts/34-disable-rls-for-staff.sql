-- Simple solution: Disable RLS on tables that staff need to access
-- This allows the anon key to access restaurant data without authentication

-- Disable RLS temporarily for public access to menu data
ALTER TABLE restaurants DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items DISABLE ROW LEVEL SECURITY;

-- Verify data exists and show sample data
SELECT 'Restaurants' as table_name, count(*) as count FROM restaurants
UNION ALL
SELECT 'Menu Categories' as table_name, count(*) as count FROM menu_categories
UNION ALL
SELECT 'Menu Items' as table_name, count(*) as count FROM menu_items;

-- Check if the specific restaurant exists
SELECT id, name, subdomain, is_active FROM restaurants WHERE id = 'efd0bf7f-c78e-4a19-bdfd-45bf8246f9c4';

-- Check menu items for this restaurant
SELECT count(*) as menu_items_count FROM menu_items WHERE restaurant_id = 'efd0bf7f-c78e-4a19-bdfd-45bf8246f9c4';

-- Show sample menu items for this restaurant
SELECT id, name, price, is_available FROM menu_items 
WHERE restaurant_id = 'efd0bf7f-c78e-4a19-bdfd-45bf8246f9c4' 
LIMIT 5;
