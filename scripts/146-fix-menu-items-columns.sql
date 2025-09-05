-- Fix menu items columns and ensure proper data types
DO $$
BEGIN
    -- Add prep_time column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'prep_time') THEN
        ALTER TABLE menu_items ADD COLUMN prep_time INTEGER DEFAULT 15;
    END IF;
    
    -- Update prep_time from preparation_time if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'preparation_time') THEN
        UPDATE menu_items SET prep_time = preparation_time WHERE prep_time IS NULL;
    END IF;
    
    -- Ensure allergens and dietary_restrictions are proper arrays
    UPDATE menu_items SET allergens = '{}' WHERE allergens IS NULL;
    UPDATE menu_items SET dietary_restrictions = '{}' WHERE dietary_restrictions IS NULL;
    
    -- Add is_active column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'is_active') THEN
        ALTER TABLE menu_items ADD COLUMN is_active BOOLEAN DEFAULT true;
    END IF;
    
    -- Update all existing items to be active
    UPDATE menu_items SET is_active = true WHERE is_active IS NULL;
END $$;
