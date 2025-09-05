-- Debug script to identify potential data issues that could cause JavaScript errors

-- Check for various null/empty scenarios in menu_items
SELECT 
  'Null or empty names' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE name IS NULL OR name = '' OR trim(name) = ''

UNION ALL

SELECT 
  'Null or empty descriptions' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE description IS NULL OR description = '' OR trim(description) = ''

UNION ALL

SELECT 
  'Null ingredients arrays' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE ingredients IS NULL

UNION ALL

SELECT 
  'Null ingredients_de arrays' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE ingredients_de IS NULL

UNION ALL

SELECT 
  'Null allergens arrays' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE allergens IS NULL

UNION ALL

SELECT 
  'Invalid price values' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_items 
WHERE price IS NULL OR price < 0;

-- Check specific problematic records
SELECT 
  id,
  name,
  description,
  ingredients,
  ingredients_de,
  allergens,
  price,
  is_featured,
  is_available,
  restaurant_id
FROM menu_items 
WHERE name IS NULL 
   OR description IS NULL 
   OR ingredients IS NULL 
   OR allergens IS NULL 
   OR price IS NULL
ORDER BY restaurant_id, name;

-- Check for array elements that might be null
SELECT 
  id,
  name,
  ingredients,
  ingredients_de,
  allergens
FROM menu_items 
WHERE array_length(ingredients, 1) > 0 
   OR array_length(ingredients_de, 1) > 0 
   OR array_length(allergens, 1) > 0
ORDER BY restaurant_id, name;

-- Check menu categories for similar issues
SELECT 
  'Category null names' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_categories 
WHERE name IS NULL OR name = '' OR trim(name) = ''

UNION ALL

SELECT 
  'Category null descriptions' as issue_type,
  COUNT(*) as count,
  array_agg(id) as affected_ids
FROM menu_categories 
WHERE description IS NULL OR description = '' OR trim(description) = '';

-- Check for problematic menu items
SELECT 
    'Menu Items with potential issues' as check_type,
    COUNT(*) as total_items,
    COUNT(CASE WHEN name IS NULL OR name = '' THEN 1 END) as null_empty_names,
    COUNT(CASE WHEN description IS NULL THEN 1 END) as null_descriptions,
    COUNT(CASE WHEN allergens IS NULL THEN 1 END) as null_allergens,
    COUNT(CASE WHEN ingredients IS NULL THEN 1 END) as null_ingredients
FROM menu_items;

-- Show specific problematic items
SELECT 
    id,
    name,
    description,
    allergens,
    ingredients,
    restaurant_id
FROM menu_items 
WHERE 
    name IS NULL OR name = '' OR
    description IS NULL OR
    allergens IS NULL OR
    ingredients IS NULL
LIMIT 10;

-- Check for array elements that might be null
SELECT 
    id,
    name,
    allergens,
    ingredients,
    ingredients_de
FROM menu_items 
WHERE 
    allergens::text LIKE '%null%' OR
    ingredients::text LIKE '%null%' OR
    ingredients_de::text LIKE '%null%'
LIMIT 10;

-- Check restaurant data
SELECT 
    'Restaurant data issues' as check_type,
    COUNT(*) as total_restaurants,
    COUNT(CASE WHEN name IS NULL OR name = '' THEN 1 END) as null_empty_names,
    COUNT(CASE WHEN description IS NULL THEN 1 END) as null_descriptions,
    COUNT(CASE WHEN subdomain IS NULL OR subdomain = '' THEN 1 END) as null_empty_subdomains
FROM restaurants;

-- Show featured items that might have issues
SELECT 
    mi.id,
    mi.name,
    mi.description,
    mi.is_featured,
    mi.is_available,
    r.name as restaurant_name,
    r.subdomain
FROM menu_items mi
JOIN restaurants r ON mi.restaurant_id = r.id
WHERE mi.is_featured = true
ORDER BY r.subdomain, mi.name;

-- Check for any remaining null values after the fix
SELECT 
    'Post-fix validation' as check_type,
    COUNT(*) as total_items,
    COUNT(CASE WHEN name IS NULL THEN 1 END) as remaining_null_names,
    COUNT(CASE WHEN description IS NULL THEN 1 END) as remaining_null_descriptions
FROM menu_items;
