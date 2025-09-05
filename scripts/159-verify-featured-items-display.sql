-- Comprehensive verification script for featured items display
-- This will help identify why featured items aren't showing on the home page

-- 1. Check all featured items and their display eligibility
SELECT 
    'Featured Items Display Check' as check_type,
    r.name as restaurant_name,
    r.subdomain,
    mi.name as item_name,
    mi.price,
    mi.is_featured,
    mi.is_available,
    mc.name as category_name,
    mc.is_active as category_active,
    r.is_active as restaurant_active,
    mi.allergens,
    CASE 
        WHEN mi.is_featured = true 
        AND mi.is_available = true 
        AND mc.is_active = true 
        AND r.is_active = true 
        THEN '✅ WILL DISPLAY'
        ELSE '❌ WILL NOT DISPLAY'
    END as display_status,
    CASE 
        WHEN mi.is_featured != true THEN 'Not marked as featured'
        WHEN mi.is_available != true THEN 'Not available'
        WHEN mc.is_active != true THEN 'Category not active'
        WHEN r.is_active != true THEN 'Restaurant not active'
        ELSE 'All conditions met'
    END as reason
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.is_featured = true
ORDER BY r.name, mi.display_order, mi.name;

-- 2. Check the complete chain of conditions for home page display
-- (restaurant active, category active, item available, item featured)
SELECT 
    r.name as restaurant_name,
    r.subdomain,
    COUNT(*) as total_items,
    COUNT(CASE WHEN mi.is_available = true THEN 1 END) as available_items,
    COUNT(CASE WHEN mi.is_featured = true THEN 1 END) as featured_items,
    COUNT(CASE WHEN mi.is_featured = true AND mi.is_available = true AND mc.is_active = true AND r.is_active = true THEN 1 END) as home_page_eligible_items
FROM restaurants r
LEFT JOIN menu_categories mc ON r.id = mc.restaurant_id
LEFT JOIN menu_items mi ON mc.id = mi.category_id
WHERE r.is_active = true
GROUP BY r.id, r.name, r.subdomain
ORDER BY r.name;

-- 3. Specific check for items that should appear on home page but might not
SELECT 
    r.name as restaurant_name,
    r.subdomain,
    mc.name as category_name,
    mi.name as item_name,
    mi.price,
    mi.is_featured,
    mi.is_available,
    mc.is_active as category_active,
    r.is_active as restaurant_active,
    CASE 
        WHEN mi.is_featured = true AND mi.is_available = true AND mc.is_active = true AND r.is_active = true 
        THEN 'SHOULD APPEAR ON HOME PAGE'
        ELSE 'WILL NOT APPEAR - ' || 
             CASE 
                 WHEN NOT mi.is_featured THEN 'NOT FEATURED'
                 WHEN NOT mi.is_available THEN 'NOT AVAILABLE'
                 WHEN NOT mc.is_active THEN 'CATEGORY INACTIVE'
                 WHEN NOT r.is_active THEN 'RESTAURANT INACTIVE'
                 ELSE 'UNKNOWN ISSUE'
             END
    END as home_page_status,
    mi.allergens,
    mi.updated_at
FROM menu_items mi
JOIN restaurants r ON mi.restaurant_id = r.id
JOIN menu_categories mc ON mi.category_id = mc.id
WHERE r.is_active = true
ORDER BY 
    CASE WHEN mi.is_featured = true AND mi.is_available = true AND mc.is_active = true THEN 0 ELSE 1 END,
    r.name, 
    mi.display_order;

-- 4. Check for any data type issues that might cause filtering problems
SELECT 
    mi.id,
    mi.name,
    mi.is_featured,
    pg_typeof(mi.is_featured) as featured_type,
    mi.is_available,
    pg_typeof(mi.is_available) as available_type,
    mi.allergens,
    pg_typeof(mi.allergens) as allergens_type,
    CASE WHEN mi.allergens IS NOT NULL THEN array_length(mi.allergens, 1) ELSE 0 END as allergens_count
FROM menu_items mi
WHERE mi.is_featured = true
ORDER BY mi.updated_at DESC
LIMIT 10;

-- 5. Check for any data type issues that might prevent display
SELECT 
    'Data Type Issues' as check_type,
    mi.name,
    mi.allergens,
    pg_typeof(mi.allergens) as allergen_data_type,
    mi.ingredients,
    pg_typeof(mi.ingredients) as ingredients_data_type,
    CASE 
        WHEN mi.allergens IS NOT NULL AND pg_typeof(mi.allergens) != 'jsonb'::regtype 
        THEN 'Allergens wrong type'
        WHEN mi.ingredients IS NOT NULL AND pg_typeof(mi.ingredients) != 'text[]'::regtype 
        THEN 'Ingredients wrong type'
        ELSE 'Data types OK'
    END as data_type_status
FROM menu_items mi
WHERE mi.is_featured = true
ORDER BY mi.name;

-- 6. Show the exact data that should be returned by the API
SELECT 
    'API Response Preview' as check_type,
    json_build_object(
        'id', mi.id,
        'name', mi.name,
        'name_de', mi.name_de,
        'description', mi.description,
        'description_de', mi.description_de,
        'price', mi.price,
        'is_featured', mi.is_featured,
        'is_vegetarian', mi.is_vegetarian,
        'is_non_veg', mi.is_non_veg,
        'allergens', mi.allergens,
        'ingredients', mi.ingredients,
        'restaurant_id', mi.restaurant_id,
        'category_id', mi.category_id
    ) as api_data
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.is_featured = true
AND mi.is_available = true
AND mc.is_active = true
AND r.is_active = true
ORDER BY r.name, mi.display_order, mi.name;

-- 7. Final summary for debugging
SELECT 
    'SUMMARY' as section,
    COUNT(DISTINCT r.id) as total_active_restaurants,
    COUNT(DISTINCT mc.id) as total_active_categories,
    COUNT(mi.id) as total_menu_items,
    COUNT(CASE WHEN mi.is_available = true THEN 1 END) as available_items,
    COUNT(CASE WHEN mi.is_featured = true THEN 1 END) as featured_items,
    COUNT(CASE WHEN mi.is_featured = true AND mi.is_available = true AND mc.is_active = true AND r.is_active = true THEN 1 END) as home_page_ready_items
FROM restaurants r
LEFT JOIN menu_categories mc ON mc.restaurant_id = r.id AND mc.is_active = true
LEFT JOIN menu_items mi ON mi.category_id = mc.id
WHERE r.is_active = true;
