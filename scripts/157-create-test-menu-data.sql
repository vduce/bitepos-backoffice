-- Create test menu data for debugging purposes
-- This script will create sample menu items if none exist

DO $$
DECLARE
    test_restaurant_id UUID;
    test_category_id UUID;
BEGIN
    -- Get the first active restaurant
    SELECT id INTO test_restaurant_id 
    FROM restaurants 
    WHERE is_active = true 
    LIMIT 1;
    
    IF test_restaurant_id IS NULL THEN
        RAISE NOTICE 'No active restaurant found. Please ensure you have an active restaurant first.';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Using restaurant ID: %', test_restaurant_id;
    
    -- Get or create a test category
    SELECT id INTO test_category_id
    FROM menu_categories
    WHERE restaurant_id = test_restaurant_id
    AND is_active = true
    LIMIT 1;
    
    IF test_category_id IS NULL THEN
        -- Create a test category
        INSERT INTO menu_categories (
            restaurant_id,
            name,
            name_de,
            description,
            category_type,
            is_active,
            display_order
        ) VALUES (
            test_restaurant_id,
            'Main Courses',
            'Hauptgerichte',
            'Our signature main dishes',
            'main',
            true,
            1
        ) RETURNING id INTO test_category_id;
        
        RAISE NOTICE 'Created test category with ID: %', test_category_id;
    END IF;
    
    -- Create test featured menu items if none exist
    IF NOT EXISTS (
        SELECT 1 FROM menu_items 
        WHERE restaurant_id = test_restaurant_id 
        AND is_featured = true 
        AND is_available = true
    ) THEN
        -- Insert test featured items
        INSERT INTO menu_items (
            restaurant_id,
            category_id,
            name,
            name_de,
            description,
            description_de,
            price,
            vat_rate,
            ingredients,
            ingredients_de,
            allergens,
            is_vegetarian,
            is_vegan,
            is_gluten_free,
            is_non_veg,
            is_available,
            is_featured,
            display_order
        ) VALUES 
        (
            test_restaurant_id,
            test_category_id,
            'Vanjaram Tawa Fish Fry',
            'Vanjaram Tawa Fisch Braten',
            'Fried Indian Mackerel fish steaks with India spices on a flat frying pan',
            'Gebratene indische Makrelen-Fischsteaks mit indischen Gewürzen in einer flachen Bratpfanne',
            18.90,
            7,
            ARRAY['Fresh Mackerel', 'Indian Spices', 'Curry Leaves', 'Turmeric', 'Red Chili'],
            ARRAY['Frische Makrele', 'Indische Gewürze', 'Curryblätter', 'Kurkuma', 'Rote Chili'],
            '["Fish"]'::jsonb,
            false,
            false,
            false,
            true,
            true,
            true,
            1
        ),
        (
            test_restaurant_id,
            test_category_id,
            'Butter Chicken',
            'Butter Hähnchen',
            'Tender chicken pieces in a rich, creamy tomato-based sauce with aromatic spices',
            'Zarte Hähnchenstücke in einer reichhaltigen, cremigen Tomaten-Sauce mit aromatischen Gewürzen',
            16.50,
            7,
            ARRAY['Chicken Breast', 'Tomatoes', 'Cream', 'Butter', 'Garam Masala'],
            ARRAY['Hähnchenbrust', 'Tomaten', 'Sahne', 'Butter', 'Garam Masala'],
            '["Dairy"]'::jsonb,
            false,
            false,
            false,
            true,
            true,
            true,
            2
        ),
        (
            test_restaurant_id,
            test_category_id,
            'Paneer Tikka Masala',
            'Paneer Tikka Masala',
            'Grilled cottage cheese cubes in a spiced curry sauce with bell peppers and onions',
            'Gegrillte Hüttenkäse-Würfel in einer würzigen Curry-Sauce mit Paprika und Zwiebeln',
            14.90,
            7,
            ARRAY['Paneer', 'Bell Peppers', 'Onions', 'Tomato Sauce', 'Indian Spices'],
            ARRAY['Paneer', 'Paprika', 'Zwiebeln', 'Tomaten-Sauce', 'Indische Gewürze'],
            '["Dairy"]'::jsonb,
            true,
            false,
            false,
            false,
            true,
            true,
            3
        );
        
        RAISE NOTICE 'Created 3 test featured menu items';
    ELSE
        RAISE NOTICE 'Featured menu items already exist';
    END IF;
    
END $$;

-- Verify the test data
SELECT 
    'Test Data Verification' as status,
    mi.name,
    mi.price,
    mi.is_featured,
    mi.is_available,
    mi.allergens,
    mc.name as category_name,
    r.name as restaurant_name
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
JOIN restaurants r ON r.id = mi.restaurant_id
WHERE mi.is_featured = true
AND mi.is_available = true
AND mc.is_active = true
AND r.is_active = true
ORDER BY mi.display_order;
