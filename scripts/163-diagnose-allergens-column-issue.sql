-- Comprehensive diagnostic script to investigate the allergens column issue
-- This script will check the current state of the database and identify the problem

-- Step 1: Check if the menu_items table exists
SELECT 
    table_name,
    table_schema
FROM information_schema.tables 
WHERE table_name = 'menu_items';

-- Step 2: Check the current structure of the menu_items table
SELECT 
    column_name,
    data_type,
    udt_name,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
ORDER BY ordinal_position;

-- Step 3: Check if allergen_type enum exists
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value,
    e.enumsortorder as sort_order
FROM pg_type t 
LEFT JOIN pg_enum e ON t.oid = e.enumtypid 
WHERE t.typname = 'allergen_type'
ORDER BY e.enumsortorder;

-- Step 4: Check for any allergen-related columns that might exist with different names
SELECT 
    column_name,
    data_type,
    udt_name
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
AND (
    column_name ILIKE '%allergen%' 
    OR column_name ILIKE '%allergy%'
    OR udt_name ILIKE '%allergen%'
);

-- Step 5: Check recent schema changes by looking at table constraints
SELECT 
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    tc.table_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'menu_items'
ORDER BY tc.constraint_type, kcu.column_name;

-- Step 6: Check indexes on menu_items table
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'menu_items'
ORDER BY indexname;

-- Step 7: Show sample data from menu_items to understand current structure
SELECT 
    id,
    name,
    price,
    is_vegetarian,
    is_vegan,
    is_gluten_free
FROM menu_items 
LIMIT 3;

-- Step 8: Check if there are any views or materialized views that might be affecting this
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_name ILIKE '%menu%' 
OR table_name ILIKE '%allergen%';

-- Step 9: Check for any triggers on the menu_items table
SELECT 
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'menu_items';

-- Step 10: Final diagnostic summary
SELECT 
    'Database diagnostic completed' as status,
    NOW() as timestamp;
