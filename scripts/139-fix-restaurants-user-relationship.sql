-- Fix restaurants table to include user_id column and link existing restaurants
DO $$
BEGIN
    -- Add user_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE restaurants ADD COLUMN user_id UUID REFERENCES auth.users(id);
        
        -- Update existing restaurants to link with users
        UPDATE restaurants 
        SET user_id = u.id 
        FROM users u 
        WHERE restaurants.id = u.restaurant_id;
        
        -- For restaurants without direct link, try to match by email
        UPDATE restaurants 
        SET user_id = au.id 
        FROM auth.users au 
        WHERE restaurants.user_id IS NULL 
        AND restaurants.email = au.email;
        
        RAISE NOTICE 'Added user_id column to restaurants table and linked existing restaurants';
    ELSE
        RAISE NOTICE 'user_id column already exists in restaurants table';
    END IF;
END $$;

-- Verify the changes
SELECT 
    r.id,
    r.name,
    r.email,
    r.user_id,
    CASE 
        WHEN r.user_id IS NOT NULL THEN 'Linked'
        ELSE 'Not Linked'
    END as link_status
FROM restaurants r
ORDER BY r.created_at DESC;
