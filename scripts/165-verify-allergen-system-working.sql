-- Comprehensive verification that the allergen system is working correctly
-- This script tests all aspects of the allergen functionality

-- Step 1: Verify table structure
SELECT 
    'STEP 1: Table Structure Check' as test_step,
    column_name,
    data_type,
    udt_name,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
AND column_name IN ('allergens', 'name', 'price', 'restaurant_id');

-- Step 2: Verify enum type exists and has all values
SELECT 
    'STEP 2: Enum Values Check' as test_step,
    enumlabel as allergen_value,
    enumsortorder as sort_order
FROM pg_enum 
WHERE enumtypid = 'allergen_type'::regtype 
ORDER BY enumsortorder;

-- Step 3: Check existing menu items and their allergen data
SELECT 
    'STEP 3: Existing Data Check' as test_step,
    COUNT(*) as total_items,
    COUNT(allergens) as items_with_allergens,
    COUNT(*) - COUNT(allergens) as items_without_allergens
FROM menu_items;

-- Step 4: Show sample of existing allergen data
SELECT 
    'STEP 4: Sample Data' as test_step,
    id,
    name,
    allergens,
    CASE 
        WHEN allergens IS NULL THEN 'NULL'
        WHEN array_length(allergens, 1) IS NULL THEN 'Empty Array'
        ELSE array_length(allergens, 1)::text || ' allergens'
    END as allergen_status
FROM menu_items 
WHERE restaurant_id IS NOT NULL
LIMIT 5;

-- Step 5: Test inserting new allergen data
DO $$
DECLARE
    test_restaurant_id uuid;
    test_category_id uuid;
    test_item_id uuid;
    inserted_allergens allergen_type[];
BEGIN
    -- Get a restaurant for testing
    SELECT r.id INTO test_restaurant_id
    FROM restaurants r
    LIMIT 1;
    
    IF test_restaurant_id IS NOT NULL THEN
        -- Get or create a category for testing
        SELECT mc.id INTO test_category_id
        FROM menu_categories mc
        WHERE mc.restaurant_id = test_restaurant_id
        LIMIT 1;
        
        IF test_category_id IS NULL THEN
            -- Create a test category
            INSERT INTO menu_categories (
                restaurant_id,
                name,
                category_type,
                display_order,
                is_active
            ) VALUES (
                test_restaurant_id,
                'Test Category (DELETE ME)',
                'food',
                999,
                true
            ) RETURNING id INTO test_category_id;
        END IF;
        
        IF test_category_id IS NOT NULL THEN
            -- Insert a comprehensive test item with various allergens
            INSERT INTO menu_items (
                restaurant_id,
                category_id,
                name,
                description,
                price,
                vat_rate,
                allergens,
                is_vegetarian,
                is_vegan,
                is_gluten_free,
                is_available,
                display_order
            ) VALUES (
                test_restaurant_id,
                test_category_id,
                'Comprehensive Allergen Test Item (DELETE ME)',
                'Test item with German additives and standard allergens',
                15.99,
                19,
                ARRAY[
                    'farbstoffe',
                    'konservierungsstoffe',
                    'geschmacksverstärker',
                    'gluten_containing_grains',
                    'milk_lactose',
                    'nuts'
                ]::allergen_type[],
                false,
                false,
                false,
                true,
                9999
            ) RETURNING id, allergens INTO test_item_id, inserted_allergens;
            
            -- Verify the insertion worked
            IF test_item_id IS NOT NULL THEN
                RAISE NOTICE 'SUCCESS: Test item inserted with ID: %', test_item_id;
                RAISE NOTICE 'Allergens inserted: %', inserted_allergens;
                
                -- Test querying by allergens
                PERFORM id FROM menu_items 
                WHERE 'farbstoffe' = ANY(allergens) 
                AND id = test_item_id;
                
                IF FOUND THEN
                    RAISE NOTICE 'SUCCESS: Can query items by allergen content';
                ELSE
                    RAISE NOTICE 'ERROR: Cannot query items by allergen content';
                END IF;
                
                -- Clean up test data
                DELETE FROM menu_items WHERE id = test_item_id;
                DELETE FROM menu_categories WHERE name = 'Test Category (DELETE ME)';
                
                RAISE NOTICE 'SUCCESS: Test data cleaned up';
            ELSE
                RAISE NOTICE 'ERROR: Failed to insert test item';
            END IF;
        ELSE
            RAISE NOTICE 'ERROR: Could not create test category';
        END IF;
    ELSE
        RAISE NOTICE 'ERROR: No restaurant found for testing';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'ERROR in test: %', SQLERRM;
        -- Try to clean up any test data that might have been created
        DELETE FROM menu_items WHERE name LIKE '%DELETE ME%';
        DELETE FROM menu_categories WHERE name LIKE '%DELETE ME%';
END $$;

-- Step 6: Final system status check
SELECT 
    'STEP 6: Final System Status' as test_step,
    'Allergen system is ' || CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'menu_items' AND column_name = 'allergens'
        ) AND EXISTS (
            SELECT 1 FROM pg_type WHERE typname = 'allergen_type'
        ) THEN 'READY'
        ELSE 'NOT READY'
    END as system_status,
    (SELECT COUNT(*) FROM pg_enum WHERE enumtypid = 'allergen_type'::regtype) as total_allergen_types;

-- Step 7: Show index status
SELECT 
    'STEP 7: Index Status' as test_step,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'menu_items' 
AND indexname LIKE '%allergen%';

-- Final summary
SELECT 
    'VERIFICATION COMPLETE' as final_status,
    NOW() as completed_at;
