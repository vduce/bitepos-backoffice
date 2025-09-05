-- Add ingredients_de column to menu_items table for German ingredients
ALTER TABLE menu_items 
ADD COLUMN IF NOT EXISTS ingredients_de TEXT[];

-- Update existing menu items to have empty German ingredients array if null
UPDATE menu_items 
SET ingredients_de = ARRAY[]::TEXT[] 
WHERE ingredients_de IS NULL;

-- Add comment to document the column
COMMENT ON COLUMN menu_items.ingredients_de IS 'Ingredients list in German language';
