-- Fix null values in menu items that could cause JavaScript errors
-- This script ensures all text fields have safe default values

BEGIN;

-- Update null names to empty strings
UPDATE menu_items 
SET name = COALESCE(name, '')
WHERE name IS NULL;

-- Update null descriptions to empty strings
UPDATE menu_items 
SET description = COALESCE(description, '')
WHERE description IS NULL;

-- Update null categories to 'Other'
UPDATE menu_items 
SET category = COALESCE(category, 'Other')
WHERE category IS NULL;

-- Ensure allergens is never null (set to empty array)
UPDATE menu_items 
SET allergens = COALESCE(allergens, '{}')
WHERE allergens IS NULL;

-- Ensure ingredients is never null (set to empty array)
UPDATE menu_items 
SET ingredients = COALESCE(ingredients, '{}')
WHERE ingredients IS NULL;

-- Ensure ingredients_de is never null (set to empty array)
UPDATE menu_items 
SET ingredients_de = COALESCE(ingredients_de, '{}')
WHERE ingredients_de IS NULL;

-- Add NOT NULL constraints to prevent future null values
ALTER TABLE menu_items 
ALTER COLUMN name SET NOT NULL,
ALTER COLUMN description SET NOT NULL;

-- Set default values for new records
ALTER TABLE menu_items 
ALTER COLUMN name SET DEFAULT '',
ALTER COLUMN description SET DEFAULT '',
ALTER COLUMN allergens SET DEFAULT '{}',
ALTER COLUMN ingredients SET DEFAULT '{}',
ALTER COLUMN ingredients_de SET DEFAULT '{}';

-- Fix restaurant data as well
UPDATE restaurants 
SET name = COALESCE(name, 'Restaurant')
WHERE name IS NULL;

UPDATE restaurants 
SET description = COALESCE(description, '')
WHERE description IS NULL;

-- Ensure restaurant names are never null
ALTER TABLE restaurants 
ALTER COLUMN name SET NOT NULL;

-- Log the fixes
DO $$
BEGIN
    RAISE NOTICE 'Fixed null values in menu_items and restaurants tables';
    RAISE NOTICE 'Added NOT NULL constraints and default values';
END $$;

COMMIT;
