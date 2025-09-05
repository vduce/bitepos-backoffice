-- Quick verification script to confirm allergens system is working
-- Run this after the fix to ensure everything is operational

-- Check table structure
SELECT 
    'TABLE STRUCTURE CHECK' as check_type,
    column_name,
    data_type,
    udt_name,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
AND column_name = 'allergens';

-- Check enum values
SELECT 
    'ENUM VALUES CHECK' as check_type,
    COUNT(*) as total_values,
    string_agg(enumlabel, ', ' ORDER BY enumsortorder) as all_values
FROM pg_enum 
WHERE enumtypid = 'allergen_type'::regtype;

-- Check index
SELECT 
    'INDEX CHECK' as check_type,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'menu_items' 
AND indexname LIKE '%allergen%';

-- Test basic functionality
DO $$
DECLARE
    test_allergens allergen_type[];
BEGIN
    -- Test creating an array of allergens
    test_allergens := ARRAY['farbstoffe', 'gluten_containing_grains', 'milk_lactose']::allergen_type[];
    
    RAISE NOTICE 'SUCCESS: Can create allergen arrays: %', test_allergens;
    
    -- Test array operations
    IF 'farbstoffe' = ANY(test_allergens) THEN
        RAISE NOTICE 'SUCCESS: Can query allergen arrays';
    ELSE
        RAISE NOTICE 'ERROR: Cannot query allergen arrays';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'ERROR: Basic functionality test failed: %', SQLERRM;
END $$;

-- Show current menu items with allergen data
SELECT 
    'CURRENT DATA CHECK' as check_type,
    COUNT(*) as total_items,
    COUNT(allergens) as items_with_allergens_column,
    SUM(CASE WHEN allergens IS NOT NULL AND array_length(allergens, 1) > 0 THEN 1 ELSE 0 END) as items_with_allergen_data
FROM menu_items;

-- Final status
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'menu_items' AND column_name = 'allergens'
        ) AND EXISTS (
            SELECT 1 FROM pg_type WHERE typname = 'allergen_type'
        ) THEN 'READY ✅'
        ELSE 'NOT READY ❌'
    END as system_status,
    NOW() as checked_at;
