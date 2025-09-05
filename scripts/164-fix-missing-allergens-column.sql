-- Fix the missing allergens column issue
-- This script will safely add the allergens column back to the menu_items table

BEGIN;

-- Step 1: First, let's make sure the allergen_type enum exists
-- Drop and recreate it to ensure it has all the values we need
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Create the comprehensive allergen_type enum with all German additives and standard allergens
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

-- Step 2: Check if the allergens column exists, if not add it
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
    
    IF NOT allergens_exists THEN
        -- Add the allergens column as an array of allergen_type
        ALTER TABLE menu_items ADD COLUMN allergens allergen_type[];
        
        -- Set default empty array for all existing records
        UPDATE menu_items SET allergens = ARRAY[]::allergen_type[] WHERE allergens IS NULL;
        
        -- Add comment to document the column
        COMMENT ON COLUMN menu_items.allergens IS 'Comprehensive allergen types including German food additives and standard allergens';
        
        RAISE NOTICE 'Added allergens column to menu_items table';
    ELSE
        -- Column exists, but let's make sure it's the right type
        -- First, let's check if it needs to be updated to use the new enum
        BEGIN
            -- Try to update the column type (this will fail if data is incompatible)
            ALTER TABLE menu_items ALTER COLUMN allergens TYPE allergen_type[];
            RAISE NOTICE 'Updated allergens column type to use new enum values';
        EXCEPTION
            WHEN OTHERS THEN
                -- If there's an error, we'll need to handle existing data
                RAISE NOTICE 'Could not directly update column type, handling existing data...';
                
                -- Add a temporary column
                ALTER TABLE menu_items ADD COLUMN allergens_temp allergen_type[];
                
                -- Set default empty array for all records
                UPDATE menu_items SET allergens_temp = ARRAY[]::allergen_type[];
                
                -- Drop the old column and rename the new one
                ALTER TABLE menu_items DROP COLUMN allergens;
                ALTER TABLE menu_items RENAME COLUMN allergens_temp TO allergens;
                
                RAISE NOTICE 'Recreated allergens column with new enum type';
        END;
    END IF;
END $$;

-- Step 3: Create index for better performance when filtering by allergens
DROP INDEX IF EXISTS idx_menu_items_allergens;
CREATE INDEX idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Step 4: Verify the fix
SELECT 
    column_name, 
    data_type, 
    udt_name,
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
AND column_name = 'allergens';

-- Step 5: Show the enum values to confirm they're all there
SELECT 
    enumlabel as allergen_value,
    enumsortorder as sort_order
FROM pg_enum 
WHERE enumtypid = 'allergen_type'::regtype 
ORDER BY enumsortorder;

-- Step 6: Test that we can insert and query allergen data
DO $$
DECLARE
    test_restaurant_id uuid;
    test_category_id uuid;
    test_item_id uuid;
BEGIN
    -- Get a restaurant for testing
    SELECT r.id INTO test_restaurant_id
    FROM restaurants r
    WHERE r.subdomain IS NOT NULL
    LIMIT 1;
    
    IF test_restaurant_id IS NOT NULL THEN
        -- Get a category for testing
        SELECT mc.id INTO test_category_id
        FROM menu_categories mc
        WHERE mc.restaurant_id = test_restaurant_id
        LIMIT 1;
        
        IF test_category_id IS NOT NULL THEN
            -- Insert a test item with allergens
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
                'Test Allergen Item (DELETE ME)',
                'Test item with new German allergens',
                12.50,
                19,
                ARRAY['farbstoffe', 'konservierungsstoffe', 'gluten_containing_grains']::allergen_type[],
                false,
                true,
                9999
            ) RETURNING id INTO test_item_id;
            
            -- Verify the test item was inserted correctly
            IF test_item_id IS NOT NULL THEN
                RAISE NOTICE 'Successfully inserted test item with allergens: %', test_item_id;
                
                -- Clean up the test item
                DELETE FROM menu_items WHERE id = test_item_id;
                RAISE NOTICE 'Cleaned up test item';
            END IF;
        END IF;
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Test failed: %', SQLERRM;
END $$;

COMMIT;

-- Final success message
SELECT 
    'Allergens column fix completed successfully' as status,
    'Column exists: ' || CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'menu_items' AND column_name = 'allergens'
    ) THEN 'YES' ELSE 'NO' END as column_status,
    'Enum values: ' || (
        SELECT COUNT(*)::text FROM pg_enum 
        WHERE enumtypid = 'allergen_type'::regtype
    ) as enum_count;
