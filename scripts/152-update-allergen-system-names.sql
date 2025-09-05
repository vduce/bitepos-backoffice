-- Update the allergen system to use descriptive names instead of codes
-- Drop the existing enum type if it exists
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Create the new allergen_type enum with descriptive names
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

-- Update the menu_items table to use the new allergen system
-- Add a temporary column for the new allergen names
ALTER TABLE menu_items ADD COLUMN allergens_new allergen_type[];

-- Set default empty array for all existing records
UPDATE menu_items SET allergens_new = ARRAY[]::allergen_type[] WHERE allergens IS NULL;
UPDATE menu_items SET allergens_new = ARRAY[]::allergen_type[] WHERE allergens IS NOT NULL;

-- Drop the old allergens column
ALTER TABLE menu_items DROP COLUMN allergens;

-- Rename the new column to allergens
ALTER TABLE menu_items RENAME COLUMN allergens_new TO allergens;

-- Add a comment to document the allergen types
COMMENT ON COLUMN menu_items.allergens IS 'Allergen types: additives_unadulterated, gluten_containing_grains, crustaceans, fish, peanuts, soy, milk_lactose, nuts, celery, mustard, sesame, wine, lupins';

-- Create an index for better performance when filtering by allergens
CREATE INDEX IF NOT EXISTS idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'menu_items' AND column_name = 'allergens';

-- Show the new enum values
SELECT enumlabel FROM pg_enum WHERE enumtypid = 'allergen_type'::regtype ORDER BY enumsortorder;

-- DEPRECATED: Use scripts 154 and 155 instead
SELECT 'This script has been replaced by safer migration scripts 154 and 155' as notice;
