-- Add German language columns to menu_categories table
ALTER TABLE menu_categories 
ADD COLUMN IF NOT EXISTS name_de TEXT,
ADD COLUMN IF NOT EXISTS description_de TEXT;

-- Add German language columns to menu_items table  
ALTER TABLE menu_items 
ADD COLUMN IF NOT EXISTS name_de TEXT,
ADD COLUMN IF NOT EXISTS description_de TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_menu_categories_name_de ON menu_categories(name_de);
CREATE INDEX IF NOT EXISTS idx_menu_items_name_de ON menu_items(name_de);

-- Update existing records to have English content as fallback
UPDATE menu_categories 
SET name_de = name 
WHERE name_de IS NULL AND name IS NOT NULL;

UPDATE menu_items 
SET name_de = name 
WHERE name_de IS NULL AND name IS NOT NULL;

UPDATE menu_categories 
SET description_de = description 
WHERE description_de IS NULL AND description IS NOT NULL;

UPDATE menu_items 
SET description_de = description 
WHERE description_de IS NULL AND description IS NOT NULL;
