-- Add is_non_veg column to menu_items table
-- This column will track whether a menu item is non-vegetarian

ALTER TABLE menu_items 
ADD COLUMN is_non_veg BOOLEAN DEFAULT false;

-- Make the column NOT NULL with default false
ALTER TABLE menu_items 
ALTER COLUMN is_non_veg SET NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN menu_items.is_non_veg IS 'Indicates if the menu item is non-vegetarian';
