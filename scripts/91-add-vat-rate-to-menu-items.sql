-- Add VAT rate column to menu_items table
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS vat_rate DECIMAL(5,4) DEFAULT 0.07;

-- Update VAT rates for different categories
-- Food items (appetizers, mains, desserts) - 7% VAT
UPDATE menu_items 
SET vat_rate = 0.07 
WHERE category IN ('appetizer', 'main', 'dessert');

-- Beverages - 19% VAT
UPDATE menu_items 
SET vat_rate = 0.19 
WHERE category = 'beverage';

-- Set default 7% for any items without a specific category
UPDATE menu_items 
SET vat_rate = 0.07 
WHERE vat_rate IS NULL;
