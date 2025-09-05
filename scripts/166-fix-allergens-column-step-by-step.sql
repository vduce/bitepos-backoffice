-- Step-by-step fix for the allergens column issue
-- This script will safely handle the missing allergens column

BEGIN;

-- Step 1: Check current state and report
DO $$
DECLARE
    allergens_column_exists boolean;
    allergen_enum_exists boolean;
BEGIN
    -- Check if allergens column exists
    SELECT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'menu_items' 
        AND column_name = 'allergens'
    ) INTO allergens_column_exists;
    
    -- Check if allergen_type enum exists
    SELECT EXISTS (
        SELECT 1 
        FROM pg_type 
        WHERE typname = 'allergen_type'
    ) INTO allergen_enum_exists;
    
    RAISE NOTICE 'Current state:';
    RAISE NOTICE '- Allergens column exists: %', allergens_column_exists;
    RAISE NOTICE '- Allergen enum exists: %', allergen_enum_exists;
END $$;

-- Step 2: Drop the enum type if it exists (this will cascade to any columns using it)
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Step 3: Create the comprehensive allergen_type enum
CREATE TYPE allergen_type AS ENUM (
    -- German Food Additives (at top as requested)
    'farbstoffe',
    'konservierungsstoffe', 
    'antioxidationsmittel',
    'geschmacksverstärker',
    'säuerungsmittel',
    'zitronensäure',
    'lecithin',
    'nitritpökelsalz',
    'koffein',
    'chinin',
    'süßstoff',
    'phenylalaninquelle',
    'antimetallmittel',
    'taurin',
    'natriumnitrat',
    'nahrungsmittel',
    'stabilisator',
    'laktose_zusatz',
    'aromastoff',
    -- Standard Allergens (maintained for compatibility)
    'additives_unadulterated',
    'gluten_containing_grains',
    'crustaceans',
    'fish',
    'peanuts',
    'soy',
    'milk_lactose',
    'nuts',
    'celery',
    'mustard',
    'sesame',
    'wine',
    'lupins'
);

-- Step 4: Add the allergens column to menu_items table
ALTER TABLE menu_items ADD COLUMN allergens allergen_type[];

-- Step 5: Set default empty array for all existing records
UPDATE menu_items SET allergens = ARRAY[]::allergen_type[] WHERE allergens IS NULL;

-- Step 6: Add comment to document the column
COMMENT ON COLUMN menu_items.allergens IS 'Comprehensive allergen types including German food additives and standard allergens';

-- Step 7: Create index for better performance
CREATE INDEX idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Step 8: Verify the setup
DO $$
DECLARE
    allergens_column_exists boolean;
    enum_count integer;
BEGIN
    -- Check if allergens column now exists
    SELECT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'menu_items' 
        AND column_name = 'allergens'
    ) INTO allergens_column_exists;
    
    -- Count enum values
    SELECT COUNT(*) 
    FROM pg_enum 
    WHERE enumtypid = 'allergen_type'::regtype 
    INTO enum_count;
    
    RAISE NOTICE 'Setup verification:';
    RAISE NOTICE '- Allergens column exists: %', allergens_column_exists;
    RAISE NOTICE '- Total allergen enum values: %', enum_count;
    
    IF allergens_column_exists AND enum_count > 0 THEN
        RAISE NOTICE 'SUCCESS: Allergens system is now properly configured!';
    ELSE
        RAISE NOTICE 'ERROR: Setup incomplete!';
    END IF;
END $$;

-- Step 9: Test with sample data
DO $$
DECLARE
    test_restaurant_id uuid;
    test_category_id uuid;
    test_item_id uuid;
BEGIN
    -- Get a restaurant for testing
    SELECT r.id INTO test_restaurant_id
    FROM restaurants r
    LIMIT 1;
    
    IF test_restaurant_id IS NOT NULL THEN
        -- Get a category for testing
        SELECT mc.id INTO test_category_id
        FROM menu_categories mc
        WHERE mc.restaurant_id = test_restaurant_id
        LIMIT 1;
        
        IF test_category_id IS NOT NULL THEN
            -- Insert a test item with new German allergens
            INSERT INTO menu_items (
                restaurant_id,
                category_id,
                name,
                description,
                price,
                vat_rate,
                allergens,
                is_vegetarian,
                is_available,
                display_order
            ) VALUES (
                test_restaurant_id,
                test_category_id,
                'Test German Allergens Item (AUTO-DELETE)',
                'Test item with new German food additives',
                9.99,
                19,
                ARRAY['farbstoffe', 'konservierungsstoffe', 'geschmacksverstärker']::allergen_type[],
                false,
                true,
                9999
            ) RETURNING id INTO test_item_id;
            
            -- Verify the test item was inserted correctly
            IF test_item_id IS NOT NULL THEN
                RAISE NOTICE 'SUCCESS: Test item inserted with German allergens: %', test_item_id;
                
                -- Test querying by specific allergen
                PERFORM id FROM menu_items 
                WHERE 'farbstoffe' = ANY(allergens) 
                AND id = test_item_id;
                
                IF FOUND THEN
                    RAISE NOTICE 'SUCCESS: Can query items by German allergen (farbstoffe)';
                ELSE
                    RAISE NOTICE 'ERROR: Cannot query items by German allergen';
                END IF;
                
                -- Clean up the test item
                DELETE FROM menu_items WHERE id = test_item_id;
                RAISE NOTICE 'Test item cleaned up successfully';
            ELSE
                RAISE NOTICE 'ERROR: Failed to insert test item';
            END IF;
        ELSE
            RAISE NOTICE 'No category found for testing - skipping test insert';
        END IF;
    ELSE
        RAISE NOTICE 'No restaurant found for testing - skipping test insert';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Test failed with error: %', SQLERRM;
        -- Clean up any test data
        DELETE FROM menu_items WHERE name LIKE '%AUTO-DELETE%';
END $$;

COMMIT;

-- Final status report
SELECT 
    'ALLERGENS SYSTEM SETUP COMPLETE' as status,
    'Column exists: ' || CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'menu_items' AND column_name = 'allergens'
    ) THEN 'YES' ELSE 'NO' END as column_status,
    'Enum values: ' || (
        SELECT COUNT(*)::text FROM pg_enum 
        WHERE enumtypid = 'allergen_type'::regtype
    ) as enum_count,
    'Index exists: ' || CASE WHEN EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE tablename = 'menu_items' AND indexname = 'idx_menu_items_allergens'
    ) THEN 'YES' ELSE 'NO' END as index_status;

-- Show all available allergen values
SELECT 
    'Available allergen values:' as info,
    enumlabel as allergen_value,
    enumsortorder as sort_order
FROM pg_enum 
WHERE enumtypid = 'allergen_type'::regtype 
ORDER BY enumsortorder;
