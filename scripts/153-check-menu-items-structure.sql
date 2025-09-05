-- Check the current structure of the menu_items table
-- This will help us understand what we're working with

SELECT 
    table_name,
    column_name,
    data_type,
    udt_name,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
ORDER BY ordinal_position;

-- Check if allergen enum exists
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value,
    e.enumsortorder as sort_order
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid 
WHERE t.typname = 'allergen_type'
ORDER BY e.enumsortorder;

-- Check existing allergen data if column exists
DO $$
DECLARE
    allergens_exists boolean;
BEGIN
    SELECT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'menu_items' 
        AND column_name = 'allergens'
    ) INTO allergens_exists;
    
    IF allergens_exists THEN
        -- Show sample allergen data
        PERFORM 'Allergens column exists - showing sample data';
    ELSE
        PERFORM 'Allergens column does not exist';
    END IF;
END $$;

-- Show sample menu items with allergen data if it exists
SELECT 
    id,
    name,
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'menu_items' 
            AND column_name = 'allergens'
        ) THEN 'Has allergens column'
        ELSE 'No allergens column'
    END as allergen_status
FROM menu_items 
LIMIT 5;
