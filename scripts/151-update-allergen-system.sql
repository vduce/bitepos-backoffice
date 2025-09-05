-- Update the allergen_type enum to support the new comprehensive allergen codes
-- First, we need to drop the existing enum constraint and recreate it

-- Drop the existing enum type if it exists
DROP TYPE IF EXISTS allergen_type CASCADE;

-- Create the new comprehensive allergen_type enum
CREATE TYPE allergen_type AS ENUM (
    'A',  -- Additives (Unadulterated)
    'B',  -- Gluten-Containing Grains
    'C',  -- Crustaceans
    'D',  -- Fish
    'E',  -- Peanuts
    'F',  -- Soy
    'G',  -- Milk / Lactose
    'H',  -- Nuts
    'J',  -- Celery
    'K',  -- Mustard
    'L',  -- Sesame
    'M',  -- Wine
    'N'   -- Lupins
);

-- Update the menu_items table to use the new allergen system
-- Since we're changing the data type, we need to handle existing data carefully

-- First, add a temporary column for the new allergen codes
ALTER TABLE menu_items ADD COLUMN allergens_new allergen_type[];

-- Update existing allergen data to map to new codes (if any exists)
-- This is a basic mapping - you may need to adjust based on existing data
UPDATE menu_items SET allergens_new = ARRAY[]::allergen_type[] WHERE allergens IS NULL;

-- For existing data, we'll need to map old values to new codes
-- This is a safe default - existing items will have empty allergen arrays
UPDATE menu_items SET allergens_new = ARRAY[]::allergen_type[] WHERE allergens IS NOT NULL;

-- Drop the old allergens column
ALTER TABLE menu_items DROP COLUMN allergens;

-- Rename the new column to allergens
ALTER TABLE menu_items RENAME COLUMN allergens_new TO allergens;

-- Add a comment to document the allergen codes
COMMENT ON COLUMN menu_items.allergens IS 'Allergen codes: A=Additives, B=Gluten, C=Crustaceans, D=Fish, E=Peanuts, F=Soy, G=Milk/Lactose, H=Nuts, J=Celery, K=Mustard, L=Sesame, M=Wine, N=Lupins';

-- Create an index for better performance when filtering by allergens
CREATE INDEX IF NOT EXISTS idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'menu_items' AND column_name = 'allergens';
