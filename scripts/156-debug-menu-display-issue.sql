-- Debug script to investigate menu display issues
-- This script will help identify why menu items might not be appearing on the customer-facing application

-- 1. Check restaurant data and status
SELECT 
    'Restaurant Status' as check_type,
    r.id,
    r.name,
    r.subdomain,
    r.is_active,
    r.created_at
FROM restaurants r
ORDER BY r.created_at DESC
LIMIT 5;

-- 2. Check menu categories and their status
SELECT 
    'Menu Categories' as check_type,
    mc.id,
    mc.restaurant_id,
    mc.name,
    mc.name_de,
    mc.is_active,
    mc.display_order,
    r.name as restaurant_name
FROM menu_categories mc
JOIN restaurants r ON r.id = mc.restaurant_id
WHERE r.is_active = true
ORDER BY mc.restaurant_id, mc.display_order;

-- 3. Check menu items and their availability
SELECT 
    'Menu Items Overview' as check_type,
    mi.id,
    mi.restaurant_id,
    mi.category_id,
    mi.name,
    mi.price,
    mi.is_available,
    mi.is_featured,
    mi.allergens,
    mc.name as category_name,
    r.name as restaurant_name
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE r.is_active = true
ORDER BY mi.restaurant_id, mi.is_featured DESC, mi.name;

-- 4. Check specifically for featured items
SELECT 
    'Featured Items' as check_type,
    mi.id,
    mi.name,
    mi.description,
    mi.price,
    mi.is_featured,
    mi.is_available,
    mi.allergens,
    mc.name as category_name,
    mc.is_active as category_active,
    r.name as restaurant_name,
    r.is_active as restaurant_active
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.is_featured = true
ORDER BY r.name, mi.name;

-- 5. Check for any data type issues with allergens
SELECT 
    'Allergen Data Types' as check_type,
    mi.id,
    mi.name,
    mi.allergens,
    pg_typeof(mi.allergens) as allergen_type,
    CASE 
        WHEN mi.allergens IS NULL THEN 'NULL'
        WHEN mi.allergens = '[]'::jsonb THEN 'Empty Array'
        WHEN jsonb_array_length(mi.allergens) = 0 THEN 'Zero Length Array'
        ELSE 'Has Data'
    END as allergen_status
FROM menu_items mi
WHERE mi.is_featured = true
ORDER BY mi.name;

-- 6. Summary statistics
SELECT 
    'Summary Statistics' as check_type,
    COUNT(*) as total_restaurants,
    COUNT(CASE WHEN r.is_active THEN 1 END) as active_restaurants
FROM restaurants r

UNION ALL

SELECT 
    'Category Statistics' as check_type,
    COUNT(*) as total_categories,
    COUNT(CASE WHEN mc.is_active THEN 1 END) as active_categories
FROM menu_categories mc
JOIN restaurants r ON r.id = mc.restaurant_id
WHERE r.is_active = true

UNION ALL

SELECT 
    'Menu Item Statistics' as check_type,
    COUNT(*) as total_items,
    COUNT(CASE WHEN mi.is_available THEN 1 END) as available_items
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE r.is_active = true AND mc.is_active = true

UNION ALL

SELECT 
    'Featured Item Statistics' as check_type,
    COUNT(*) as total_featured,
    COUNT(CASE WHEN mi.is_available AND mc.is_active AND r.is_active THEN 1 END) as displayable_featured
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.is_featured = true;
