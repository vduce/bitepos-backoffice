-- Fix the Vanjaram Tawa Fish Fry item to ensure it appears on the home page
-- This script specifically targets the fish fry item and ensures all conditions are met

DO $$
DECLARE
    item_count INTEGER;
    restaurant_count INTEGER;
BEGIN
    -- First, let's see if we can find the Vanjaram Fish Fry item
    SELECT COUNT(*) INTO item_count
    FROM menu_items mi
    WHERE mi.name ILIKE '%vanjaram%' OR mi.name ILIKE '%fish fry%';
    
    RAISE NOTICE 'Found % items matching Vanjaram/Fish Fry', item_count;
    
    IF item_count > 0 THEN
        -- Update the specific item to ensure it's featured and available
        UPDATE menu_items 
        SET 
            is_featured = true,
            is_available = true,
            is_non_veg = true,
            allergens = CASE 
                WHEN allergens IS NULL OR allergens = '[]'::jsonb 
                THEN '["Fish"]'::jsonb 
                ELSE allergens 
            END,
            updated_at = NOW()
        WHERE (name ILIKE '%vanjaram%' OR name ILIKE '%fish fry%')
        AND restaurant_id IN (
            SELECT r.id FROM restaurants r WHERE r.is_active = true
        )
        AND category_id IN (
            SELECT mc.id FROM menu_categories mc WHERE mc.is_active = true
        );
        
        GET DIAGNOSTICS item_count = ROW_COUNT;
        RAISE NOTICE 'Updated % Vanjaram Fish Fry items', item_count;
        
        -- Also ensure the restaurant and category are active
        UPDATE restaurants 
        SET is_active = true 
        WHERE id IN (
            SELECT DISTINCT mi.restaurant_id 
            FROM menu_items mi 
            WHERE mi.name ILIKE '%vanjaram%' OR mi.name ILIKE '%fish fry%'
        );
        
        UPDATE menu_categories 
        SET is_active = true 
        WHERE id IN (
            SELECT DISTINCT mi.category_id 
            FROM menu_items mi 
            WHERE mi.name ILIKE '%vanjaram%' OR mi.name ILIKE '%fish fry%'
        );
        
    ELSE
        RAISE NOTICE 'No Vanjaram Fish Fry items found. You may need to create the item first.';
    END IF;
    
END $$;

-- Verify the fix
SELECT 
    'Vanjaram Fish Fry Status' as check_type,
    mi.id,
    mi.name,
    mi.description,
    mi.price,
    mi.is_featured,
    mi.is_available,
    mi.is_non_veg,
    mi.allergens,
    mc.name as category_name,
    mc.is_active as category_active,
    r.name as restaurant_name,
    r.is_active as restaurant_active,
    CASE 
        WHEN mi.is_featured AND mi.is_available AND mc.is_active AND r.is_active 
        THEN 'SHOULD APPEAR ON HOME PAGE' 
        ELSE 'WILL NOT APPEAR - CHECK CONDITIONS' 
    END as display_status
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.name ILIKE '%vanjaram%' OR mi.name ILIKE '%fish fry%'
ORDER BY mi.name;
