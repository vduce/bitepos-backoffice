-- Add table_number column to reservations table if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'reservations' 
        AND column_name = 'table_number'
    ) THEN
        ALTER TABLE reservations ADD COLUMN table_number VARCHAR(50);
        
        -- Add index for better performance
        CREATE INDEX IF NOT EXISTS idx_reservations_table_number ON reservations(table_number);
        
        RAISE NOTICE 'Added table_number column to reservations table';
    ELSE
        RAISE NOTICE 'table_number column already exists in reservations table';
    END IF;
END $$;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'reservations' 
AND column_name = 'table_number';
