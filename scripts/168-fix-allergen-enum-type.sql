-- Fix allergen enum type issues and update to new allergen system
-- This script addresses the "invalid input value for enum allergen_type" error

BEGIN;

-- Step 1: Check if allergen_type enum exists and drop it
DO $$
DECLARE
    enum_exists boolean;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'allergen_type'
    ) INTO enum_exists;
    
    IF enum_exists THEN
        RAISE NOTICE 'Dropping existing allergen_type enum...';
        
        -- First, we need to remove any columns that use this enum
        -- Check if any columns use this enum type
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'menu_items' 
            AND column_name = 'allergens' 
            AND data_type = 'ARRAY'
        ) THEN
            -- Convert the column to text array first
            ALTER TABLE menu_items ALTER COLUMN allergens TYPE text[] USING allergens::text[];
            RAISE NOTICE 'Converted allergens column to text array';
        END IF;
        
        -- Now drop the enum type
        DROP TYPE IF EXISTS allergen_type CASCADE;
        RAISE NOTICE 'Dropped allergen_type enum successfully';
    ELSE
        RAISE NOTICE 'allergen_type enum does not exist, skipping drop';
    END IF;
END $$;

-- Step 2: Ensure allergens column is text array
DO $$
DECLARE
    column_type text;
BEGIN
    SELECT data_type INTO column_type
    FROM information_schema.columns 
    WHERE table_name = 'menu_items' 
    AND column_name = 'allergens';
    
    IF column_type IS NULL THEN
        -- Column doesn't exist, add it
        ALTER TABLE menu_items ADD COLUMN allergens text[];
        RAISE NOTICE 'Added allergens column as text array';
    ELSIF column_type != 'ARRAY' THEN
        -- Column exists but wrong type, convert it
        ALTER TABLE menu_items ALTER COLUMN allergens TYPE text[] USING 
            CASE 
                WHEN allergens IS NULL THEN NULL
                ELSE string_to_array(allergens::text, ',')
            END;
        RAISE NOTICE 'Converted allergens column to text array';
    ELSE
        RAISE NOTICE 'allergens column already exists as array type';
    END IF;
END $$;

-- Step 3: Create validation constraint for the 34 new allergens
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS valid_allergens_check;

ALTER TABLE menu_items ADD CONSTRAINT valid_allergens_check 
CHECK (
    allergens IS NULL OR 
    (
        allergens <@ ARRAY[
            'gluten', 'krebstiere', 'eier', 'fisch', 'erdnuesse', 'soja', 
            'milch', 'schalenfruchte', 'sellerie', 'senf', 'sesam', 
            'schwefeldioxid', 'lupinen', 'weichtiere', 'mais', 'reis', 
            'hafer', 'gerste', 'roggen', 'weizen', 'dinkel', 'kamut', 
            'mandeln', 'haselnuesse', 'walnuesse', 'cashewnuesse', 
            'pistazien', 'paranuss', 'macadamia', 'pekannuss', 
            'queenslandnuss', 'laktose', 'histamin', 'fruktose'
        ]::text[]
    )
);

-- Step 4: Create helper function for allergen validation
CREATE OR REPLACE FUNCTION validate_allergens(allergen_array text[])
RETURNS boolean AS $$
DECLARE
    valid_allergens text[] := ARRAY[
        'gluten', 'krebstiere', 'eier', 'fisch', 'erdnuesse', 'soja', 
        'milch', 'schalenfruchte', 'sellerie', 'senf', 'sesam', 
        'schwefeldioxid', 'lupinen', 'weichtiere', 'mais', 'reis', 
        'hafer', 'gerste', 'roggen', 'weizen', 'dinkel', 'kamut', 
        'mandeln', 'haselnuesse', 'walnuesse', 'cashewnuesse', 
        'pistazien', 'paranuss', 'macadamia', 'pekannuss', 
        'queenslandnuss', 'laktose', 'histamin', 'fruktose'
    ];
    allergen text;
BEGIN
    IF allergen_array IS NULL THEN
        RETURN true;
    END IF;
    
    FOREACH allergen IN ARRAY allergen_array
    LOOP
        IF NOT (allergen = ANY(valid_allergens)) THEN
            RETURN false;
        END IF;
    END LOOP;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Step 5: Migrate existing allergen data (if any old format exists)
DO $$
DECLARE
    rec record;
    new_allergens text[];
BEGIN
    -- Update any old allergen values to new format
    FOR rec IN 
        SELECT id, allergens 
        FROM menu_items 
        WHERE allergens IS NOT NULL 
        AND array_length(allergens, 1) > 0
    LOOP
        new_allergens := ARRAY[]::text[];
        
        -- Map old allergen values to new ones (if needed)
        FOR i IN 1..array_length(rec.allergens, 1)
        LOOP
            CASE rec.allergens[i]
                WHEN 'celery' THEN new_allergens := array_append(new_allergens, 'sellerie');
                WHEN 'mustard' THEN new_allergens := array_append(new_allergens, 'senf');
                WHEN 'sesame' THEN new_allergens := array_append(new_allergens, 'sesam');
                WHEN 'sulphur_dioxide' THEN new_allergens := array_append(new_allergens, 'schwefeldioxid');
                WHEN 'lupin' THEN new_allergens := array_append(new_allergens, 'lupinen');
                WHEN 'molluscs' THEN new_allergens := array_append(new_allergens, 'weichtiere');
                WHEN 'crustaceans' THEN new_allergens := array_append(new_allergens, 'krebstiere');
                WHEN 'eggs' THEN new_allergens := array_append(new_allergens, 'eier');
                WHEN 'fish' THEN new_allergens := array_append(new_allergens, 'fisch');
                WHEN 'peanuts' THEN new_allergens := array_append(new_allergens, 'erdnuesse');
                WHEN 'soybeans' THEN new_allergens := array_append(new_allergens, 'soja');
                WHEN 'milk' THEN new_allergens := array_append(new_allergens, 'milch');
                WHEN 'nuts' THEN new_allergens := array_append(new_allergens, 'schalenfruchte');
                ELSE 
                    -- Keep the value if it's already in the new format
                    IF rec.allergens[i] = ANY(ARRAY[
                        'gluten', 'krebstiere', 'eier', 'fisch', 'erdnuesse', 'soja', 
                        'milch', 'schalenfruchte', 'sellerie', 'senf', 'sesam', 
                        'schwefeldioxid', 'lupinen', 'weichtiere', 'mais', 'reis', 
                        'hafer', 'gerste', 'roggen', 'weizen', 'dinkel', 'kamut', 
                        'mandeln', 'haselnuesse', 'walnuesse', 'cashewnuesse', 
                        'pistazien', 'paranuss', 'macadamia', 'pekannuss', 
                        'queenslandnuss', 'laktose', 'histamin', 'fruktose'
                    ]) THEN
                        new_allergens := array_append(new_allergens, rec.allergens[i]);
                    END IF;
            END CASE;
        END LOOP;
        
        -- Update the record with new allergens
        IF array_length(new_allergens, 1) > 0 THEN
            UPDATE menu_items 
            SET allergens = new_allergens 
            WHERE id = rec.id;
        END IF;
    END LOOP;
    
    RAISE NOTICE 'Migrated existing allergen data to new format';
END $$;

-- Step 6: Create index for better performance
CREATE INDEX IF NOT EXISTS idx_menu_items_allergens ON menu_items USING GIN (allergens);

-- Step 7: Verify the changes
DO $$
DECLARE
    constraint_count integer;
    function_exists boolean;
BEGIN
    -- Check constraint
    SELECT COUNT(*) INTO constraint_count
    FROM information_schema.table_constraints 
    WHERE table_name = 'menu_items' 
    AND constraint_name = 'valid_allergens_check';
    
    -- Check function
    SELECT EXISTS (
        SELECT 1 FROM pg_proc WHERE proname = 'validate_allergens'
    ) INTO function_exists;
    
    RAISE NOTICE 'Allergen system update completed:';
    RAISE NOTICE '- Constraint created: %', CASE WHEN constraint_count > 0 THEN 'YES' ELSE 'NO' END;
    RAISE NOTICE '- Validation function created: %', CASE WHEN function_exists THEN 'YES' ELSE 'NO' END;
    RAISE NOTICE '- Supported allergens: 34 total';
END $$;

COMMIT;

-- Final verification query
SELECT 
    'Allergen system ready' as status,
    COUNT(*) as total_menu_items,
    COUNT(CASE WHEN allergens IS NOT NULL THEN 1 END) as items_with_allergens
FROM menu_items;
