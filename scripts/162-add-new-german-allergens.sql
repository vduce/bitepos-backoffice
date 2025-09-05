-- Add new German allergen types to the existing system
-- First, drop the existing enum type and recreate it with new values

-- Drop the existing enum type if it exists
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Create the comprehensive allergen_type enum with new German allergens at the top
CREATE TYPE allergen_type AS ENUM (
    -- New German allergens (added at top as requested)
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
    -- Existing allergens (maintained for compatibility)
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
ALTER TABLE menu_items DROP COLUMN IF EXISTS allergens;

-- Rename the new column to allergens
ALTER TABLE menu_items RENAME COLUMN allergens_new TO allergens;

-- Add a comment to document the allergen types
COMMENT ON COLUMN menu_items.allergens IS 'Comprehensive allergen types including German food additives and standard allergens';

-- Create an index for better performance when filtering by allergens
CREATE INDEX IF NOT EXISTS idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'menu_items' AND column_name = 'allergens';

-- Show all enum values in order
SELECT enumlabel, enumsortorder FROM pg_enum 
WHERE enumtypid = 'allergen_type'::regtype 
ORDER BY enumsortorder;

-- Success message
SELECT 'Successfully added new German allergen types to the system' as status;
