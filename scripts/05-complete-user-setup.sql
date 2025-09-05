-- Complete User Setup Script
-- This ensures everything is properly configured for the user

-- 1. First verify the restaurant exists and is properly set up
SELECT 
    id,
    name,
    email,
    subscription_plan,
    subscription_status,
    trial_end_date,
    created_at
FROM restaurants 
WHERE email = 'chintanp@yopmail.com';

-- 2. Verify the user record is complete
SELECT 
    u.id,
    u.restaurant_id,
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.email_verified,
    u.is_active,
    r.name as restaurant_name
FROM users u
JOIN restaurants r ON u.restaurant_id = r.id
WHERE u.email = 'chintanp@yopmail.com';

-- 3. If needed, create some sample menu categories for the restaurant
INSERT INTO menu_categories (restaurant_id, name, name_en, category_type, display_order)
SELECT 
    r.id,
    'Appetizers',
    'Appetizers',
    'vorspeisen',
    1
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM menu_categories mc 
    WHERE mc.restaurant_id = r.id AND mc.category_type = 'vorspeisen'
);

INSERT INTO menu_categories (restaurant_id, name, name_en, category_type, display_order)
SELECT 
    r.id,
    'Main Courses',
    'Main Courses',
    'hauptspeisen',
    2
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM menu_categories mc 
    WHERE mc.restaurant_id = r.id AND mc.category_type = 'hauptspeisen'
);

INSERT INTO menu_categories (restaurant_id, name, name_en, category_type, display_order)
SELECT 
    r.id,
    'Beverages',
    'Beverages',
    'getraenke',
    3
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM menu_categories mc 
    WHERE mc.restaurant_id = r.id AND mc.category_type = 'getraenke'
);

-- 4. Create some sample restaurant tables
INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity)
SELECT 
    r.id,
    '1',
    'Table 1',
    4
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM restaurant_tables rt 
    WHERE rt.restaurant_id = r.id AND rt.table_number = '1'
);

INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity)
SELECT 
    r.id,
    '2',
    'Table 2',
    2
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM restaurant_tables rt 
    WHERE rt.restaurant_id = r.id AND rt.table_number = '2'
);

INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity)
SELECT 
    r.id,
    '3',
    'Table 3',
    6
FROM restaurants r
WHERE r.email = 'chintanp@yopmail.com'
AND NOT EXISTS (
    SELECT 1 FROM restaurant_tables rt 
    WHERE rt.restaurant_id = r.id AND rt.table_number = '3'
);

-- 5. Final verification - show complete user setup
SELECT 
    'User Details' as section,
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.email_verified,
    u.is_active,
    r.name as restaurant_name,
    r.subscription_plan,
    r.subscription_status
FROM users u
JOIN restaurants r ON u.restaurant_id = r.id
WHERE u.email = 'chintanp@yopmail.com'

UNION ALL

SELECT 
    'Menu Categories' as section,
    mc.name,
    mc.category_type,
    mc.display_order::text,
    '',
    '',
    '',
    '',
    ''
FROM menu_categories mc
JOIN restaurants r ON mc.restaurant_id = r.id
WHERE r.email = 'chintanp@yopmail.com'

UNION ALL

SELECT 
    'Restaurant Tables' as section,
    rt.table_number,
    rt.table_name,
    rt.seating_capacity::text,
    '',
    '',
    '',
    '',
    ''
FROM restaurant_tables rt
JOIN restaurants r ON rt.restaurant_id = r.id
WHERE r.email = 'chintanp@yopmail.com'
ORDER BY section, email;
