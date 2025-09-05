-- Check if is_active column exists in menu_items table, if not add it
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'menu_items' 
        AND column_name = 'is_active'
    ) THEN
        ALTER TABLE menu_items ADD COLUMN is_active BOOLEAN DEFAULT true;
        
        -- Update existing records to set is_active based on is_available
        UPDATE menu_items SET is_active = is_available WHERE is_active IS NULL;
        
        -- Set NOT NULL constraint
        ALTER TABLE menu_items ALTER COLUMN is_active SET NOT NULL;
        
        RAISE NOTICE 'Added is_active column to menu_items table';
    ELSE
        RAISE NOTICE 'is_active column already exists in menu_items table';
    END IF;
END $$;

-- Ensure is_available column exists and has proper default
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'menu_items' 
        AND column_name = 'is_available'
    ) THEN
        ALTER TABLE menu_items ADD COLUMN is_available BOOLEAN DEFAULT true NOT NULL;
        RAISE NOTICE 'Added is_available column to menu_items table';
    END IF;
END $$;
