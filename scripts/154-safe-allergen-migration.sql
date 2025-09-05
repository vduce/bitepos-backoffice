-- Safe migration script for allergen system
-- This script handles different possible current states and drops existing data

BEGIN;

-- Step 1: Drop existing allergen-related constraints and indexes
DROP INDEX IF EXISTS idx_menu_items_allergens;

-- Step 2: Check if allergens column exists and handle it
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
        -- Drop the existing allergens column completely to start fresh
        ALTER TABLE menu_items DROP COLUMN allergens;
    END IF;
END $$;

-- Step 3: Drop existing allergen enum if it exists
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Step 4: Create the new allergen_type enum with descriptive names
CREATE TYPE allergen_type AS ENUM (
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

-- Step 5: Add the new allergens column as an array
ALTER TABLE menu_items ADD COLUMN allergens allergen_type[];

-- Step 6: Set default empty array for all existing records
UPDATE menu_items SET allergens = ARRAY[]::allergen_type[] WHERE allergens IS NULL;

-- Step 7: Add index for better performance
CREATE INDEX idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Step 8: Add comment to document the allergen types
COMMENT ON COLUMN menu_items.allergens IS 'Allergen types: additives_unadulterated, gluten_containing_grains, crustaceans, fish, peanuts, soy, milk_lactose, nuts, celery, mustard, sesame, wine, lupins';

COMMIT;

-- Verify the final structure
SELECT 
    column_name, 
    data_type, 
    udt_name,
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'menu_items' 
AND column_name = 'allergens';

-- Show the enum values
SELECT enumlabel as allergen_value FROM pg_enum WHERE enumtypid = 'allergen_type'::regtype ORDER BY enumsortorder;
