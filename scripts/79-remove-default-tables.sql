-- Remove any default tables that were automatically created
-- This script removes default tables for restaurants that were created automatically

DO $$
DECLARE
    restaurant_record RECORD;
BEGIN
    -- Loop through all restaurants
    FOR restaurant_record IN 
        SELECT r.id, r.name, r.user_id 
        FROM restaurants r
        WHERE r.user_id IS NOT NULL
    LOOP
        -- Delete default tables (Table 1, Table 2, Table 3) for each restaurant
        DELETE FROM restaurant_tables 
        WHERE restaurant_id = restaurant_record.id 
        AND table_name IN ('Table 1', 'Table 2', 'Table 3')
        AND table_number IN ('1', '2', '3');
        
        RAISE NOTICE 'Removed default tables for restaurant: % (ID: %)', restaurant_record.name, restaurant_record.id;
    END LOOP;
    
    RAISE NOTICE 'Default table cleanup completed';
END $$;

-- Verify the cleanup
SELECT 
    r.name as restaurant_name,
    COUNT(rt.id) as remaining_tables
FROM restaurants r
LEFT JOIN restaurant_tables rt ON r.id = rt.restaurant_id
GROUP BY r.id, r.name
ORDER BY r.name;
