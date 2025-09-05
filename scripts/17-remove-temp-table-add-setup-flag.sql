-- Remove temporary restaurant table and add setup_completed flag to users table

-- Drop the temporary table if it exists
DROP TABLE IF EXISTS temp_restaurant_registrations;

-- Add setup_completed column to users table if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS setup_completed BOOLEAN DEFAULT FALSE;

-- Update existing users to have setup_completed = true if they have a restaurant_id
UPDATE users SET setup_completed = TRUE WHERE restaurant_id IS NOT NULL;

-- Make restaurant_id nullable for new users who haven't completed setup yet
ALTER TABLE users ALTER COLUMN restaurant_id DROP NOT NULL;

-- Verify the changes
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('restaurant_id', 'setup_completed');
