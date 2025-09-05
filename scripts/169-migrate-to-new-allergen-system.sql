-- Migrate allergen system to new German standard allergens
-- This script safely transitions from old enum/text system to new text array system

BEGIN;

-- Step 1: Backup existing allergen data
CREATE TABLE IF NOT EXISTS allergen_migration_backup AS
SELECT 
    id,
    name,
    allergens,
    allergens::text as allergens_backup,
    created_at,
    updated_at
FROM menu_items 
WHERE allergens IS NOT NULL 
AND (
    array_length(allergens, 1) > 0 
    OR allergens::text != '{}'
);

-- Step 2: Drop any existing constraints related to allergens
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS valid_allergens_check;
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_allergens_check;

-- Step 3: Drop the old allergen_type enum if it exists
DO $$
DECLARE
    enum_exists boolean;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'allergen_type'
    ) INTO enum_exists;
    
    IF enum_exists THEN
        RAISE NOTICE 'Dropping existing allergen_type enum...';
        
        -- First convert any enum columns to text
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'menu_items' 
            AND column_name = 'allergens' 
            AND udt_name = '_allergen_type'
        ) THEN
            -- Convert enum array to text array
            ALTER TABLE menu_items ALTER COLUMN allergens TYPE text[] USING allergens::text[];
            RAISE NOTICE 'Converted allergens column from enum array to text array';
        END IF;
        
        -- Now drop the enum type
        DROP TYPE IF EXISTS allergen_type CASCADE;
        RAISE NOTICE 'Dropped allergen_type enum successfully';
    ELSE
        RAISE NOTICE 'allergen_type enum does not exist, skipping drop';
    END IF;
END $$;

-- Step 4: Ensure allergens column is text array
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
        ALTER TABLE menu_items ADD COLUMN allergens text[] DEFAULT '{}';
        RAISE NOTICE 'Added allergens column as text array';
    ELSIF column_type != 'ARRAY' THEN
        -- Column exists but wrong type, convert it
        ALTER TABLE menu_items ALTER COLUMN allergens TYPE text[] USING 
            CASE 
                WHEN allergens IS NULL THEN '{}'::text[]
                WHEN allergens::text = '' THEN '{}'::text[]
                WHEN allergens::text = '{}' THEN '{}'::text[]
                ELSE string_to_array(trim(both '{}' from allergens::text), ',')
            END;
        RAISE NOTICE 'Converted allergens column to text array';
    ELSE
        RAISE NOTICE 'allergens column already exists as array type';
    END IF;
    
    -- Ensure default value
    ALTER TABLE menu_items ALTER COLUMN allergens SET DEFAULT '{}';
    
    -- Clean up any null values
    UPDATE menu_items SET allergens = '{}' WHERE allergens IS NULL;
END $$;

-- Step 5: Map old allergen values to new German standard values
DO $$
DECLARE
    rec record;
    new_allergens text[];
    old_allergen text;
BEGIN
    RAISE NOTICE 'Starting allergen value migration...';
    
    FOR rec IN 
        SELECT id, allergens 
        FROM menu_items 
        WHERE allergens IS NOT NULL 
        AND array_length(allergens, 1) > 0
    LOOP
        new_allergens := ARRAY[]::text[];
        
        -- Map each old allergen to new format
        FOR i IN 1..array_length(rec.allergens, 1)
        LOOP
            old_allergen := rec.allergens[i];
            
            -- Map old values to new German standard values
            CASE old_allergen
                -- EU Standard allergens mapping
                WHEN 'gluten' THEN new_allergens := array_append(new_allergens, 'glutenhaltige');
                WHEN 'glutenhaltige' THEN new_allergens := array_append(new_allergens, 'glutenhaltige');
                WHEN 'glutenhaltiges' THEN new_allergens := array_append(new_allergens, 'glutenhaltige');
                WHEN 'glutenhaltig' THEN new_allergens := array_append(new_allergens, 'glutenhaltige');
                
                WHEN 'krebstiere' THEN new_allergens := array_append(new_allergens, 'krebstiere');
                WHEN 'crustaceans' THEN new_allergens := array_append(new_allergens, 'krebstiere');
                
                WHEN 'eier' THEN new_allergens := array_append(new_allergens, 'eier');
                WHEN 'eggs' THEN new_allergens := array_append(new_allergens, 'eier');
                
                WHEN 'fisch' THEN new_allergens := array_append(new_allergens, 'fisch');
                WHEN 'fish' THEN new_allergens := array_append(new_allergens, 'fisch');
                
                WHEN 'erdnusse' THEN new_allergens := array_append(new_allergens, 'erdnusse');
                WHEN 'erdnuesse' THEN new_allergens := array_append(new_allergens, 'erdnusse');
                WHEN 'peanuts' THEN new_allergens := array_append(new_allergens, 'erdnusse');
                
                WHEN 'sojabohnen' THEN new_allergens := array_append(new_allergens, 'sojabohnen');
                WHEN 'soja' THEN new_allergens := array_append(new_allergens, 'sojabohnen');
                WHEN 'soybeans' THEN new_allergens := array_append(new_allergens, 'sojabohnen');
                
                WHEN 'milch' THEN new_allergens := array_append(new_allergens, 'milch');
                WHEN 'milk' THEN new_allergens := array_append(new_allergens, 'milch');
                
                WHEN 'schalenfruchte' THEN new_allergens := array_append(new_allergens, 'schalenfruchte');
                WHEN 'nuts' THEN new_allergens := array_append(new_allergens, 'schalenfruchte');
                WHEN 'tree_nuts' THEN new_allergens := array_append(new_allergens, 'schalenfruchte');
                
                WHEN 'sellerie' THEN new_allergens := array_append(new_allergens, 'sellerie');
                WHEN 'celery' THEN new_allergens := array_append(new_allergens, 'sellerie');
                
                WHEN 'senf' THEN new_allergens := array_append(new_allergens, 'senf');
                WHEN 'mustard' THEN new_allergens := array_append(new_allergens, 'senf');
                
                WHEN 'sesam' THEN new_allergens := array_append(new_allergens, 'sesam');
                WHEN 'sesame' THEN new_allergens := array_append(new_allergens, 'sesam');
                
                WHEN 'schwefeloxid_sulfite' THEN new_allergens := array_append(new_allergens, 'schwefeloxid_sulfite');
                WHEN 'schwefeldioxid' THEN new_allergens := array_append(new_allergens, 'schwefeloxid_sulfite');
                WHEN 'sulfite' THEN new_allergens := array_append(new_allergens, 'schwefeloxid_sulfite');
                WHEN 'sulphur_dioxide' THEN new_allergens := array_append(new_allergens, 'schwefeloxid_sulfite');
                
                WHEN 'lupinen' THEN new_allergens := array_append(new_allergens, 'lupinen');
                WHEN 'lupin' THEN new_allergens := array_append(new_allergens, 'lupinen');
                
                WHEN 'weichtiere' THEN new_allergens := array_append(new_allergens, 'weichtiere');
                WHEN 'molluscs' THEN new_allergens := array_append(new_allergens, 'weichtiere');
                
                -- Keep new allergens as they are
                WHEN 'farbstoffe' THEN new_allergens := array_append(new_allergens, 'farbstoffe');
                WHEN 'konservierungsstoffe' THEN new_allergens := array_append(new_allergens, 'konservierungsstoffe');
                WHEN 'antioxidationsmittel' THEN new_allergens := array_append(new_allergens, 'antioxidationsmittel');
                WHEN 'zitronensaure' THEN new_allergens := array_append(new_allergens, 'zitronensaure');
                WHEN 'lecithin' THEN new_allergens := array_append(new_allergens, 'lecithin');
                WHEN 'phosphat' THEN new_allergens := array_append(new_allergens, 'phosphat');
                WHEN 'nitripokelsalz' THEN new_allergens := array_append(new_allergens, 'nitripokelsalz');
                WHEN 'milcheiweiss' THEN new_allergens := array_append(new_allergens, 'milcheiweiss');
                WHEN 'koffein' THEN new_allergens := array_append(new_allergens, 'koffein');
                WHEN 'chinin' THEN new_allergens := array_append(new_allergens, 'chinin');
                WHEN 'sussstoff' THEN new_allergens := array_append(new_allergens, 'sussstoff');
                WHEN 'phenylalaninquelle' THEN new_allergens := array_append(new_allergens, 'phenylalaninquelle');
                WHEN 'gewachst' THEN new_allergens := array_append(new_allergens, 'gewachst');
                WHEN 'taurin' THEN new_allergens := array_append(new_allergens, 'taurin');
                WHEN 'natriumnitrat' THEN new_allergens := array_append(new_allergens, 'natriumnitrat');
                WHEN 'sauerungsmittel' THEN new_allergens := array_append(new_allergens, 'sauerungsmittel');
                WHEN 'stabilisator' THEN new_allergens := array_append(new_allergens, 'stabilisator');
                WHEN 'laktose' THEN new_allergens := array_append(new_allergens, 'laktose');
                WHEN 'geschmacksverstarker' THEN new_allergens := array_append(new_allergens, 'geschmacksverstarker');
                
                ELSE
                    -- Log unknown allergens but don't add them
                    RAISE NOTICE 'Unknown allergen found: % (item id: %)', old_allergen, rec.id;
            END CASE;
        END LOOP;
        
        -- Remove duplicates and update the record
        new_allergens := (
            SELECT ARRAY(
                SELECT DISTINCT unnest(new_allergens) 
                ORDER BY unnest(new_allergens)
            )
        );
        
        -- Update the menu item with new allergens
        UPDATE menu_items 
        SET 
            allergens = new_allergens,
            updated_at = NOW()
        WHERE id = rec.id;
        
        RAISE NOTICE 'Updated item % - Old: %, New: %', rec.id, rec.allergens, new_allergens;
    END LOOP;
    
    RAISE NOTICE 'Allergen migration completed!';
END $$;

-- Step 6: Add validation constraint for new allergen values
ALTER TABLE menu_items ADD CONSTRAINT valid_allergens_check 
CHECK (
    allergens IS NULL OR 
    allergens <@ ARRAY[
        'glutenhaltige', 'krebstiere', 'eier', 'fisch', 'erdnusse', 'sojabohnen', 
        'milch', 'schalenfruchte', 'sellerie', 'senf', 'sesam', 'schwefeloxid_sulfite', 
        'lupinen', 'weichtiere', 'farbstoffe', 'konservierungsstoffe', 'antioxidationsmittel', 
        'zitronensaure', 'lecithin', 'phosphat', 'nitripokelsalz', 'milcheiweiss', 
        'koffein', 'chinin', 'sussstoff', 'phenylalaninquelle', 'gewachst', 'taurin', 
        'sulfite', 'natriumnitrat', 'sauerungsmittel', 'stabilisator', 'laktose', 
        'geschmacksverstarker'
    ]::text[]
);

-- Step 7: Create helper function for allergen validation
CREATE OR REPLACE FUNCTION validate_new_allergens(allergen_array text[])
RETURNS boolean AS $$
DECLARE
    valid_allergens text[] := ARRAY[
        'glutenhaltige', 'krebstiere', 'eier', 'fisch', 'erdnusse', 'sojabohnen', 
        'milch', 'schalenfruchte', 'sellerie', 'senf', 'sesam', 'schwefeloxid_sulfite', 
        'lupinen', 'weichtiere', 'farbstoffe', 'konservierungsstoffe', 'antioxidationsmittel', 
        'zitronensaure', 'lecithin', 'phosphat', 'nitripokelsalz', 'milcheiweiss', 
        'koffein', 'chinin', 'sussstoff', 'phenylalaninquelle', 'gewachst', 'taurin', 
        'sulfite', 'natriumnitrat', 'sauerungsmittel', 'stabilisator', 'laktose', 
        'geschmacksverstarker'
    ];
    allergen text;
BEGIN
    IF allergen_array IS NULL OR array_length(allergen_array, 1) = 0 THEN
        RETURN true;
    END IF;
    
    FOREACH allergen IN ARRAY allergen_array
    LOOP
        IF NOT (allergen = ANY(valid_allergens)) THEN
            RAISE NOTICE 'Invalid allergen found: %', allergen;
            RETURN false;
        END IF;
    END LOOP;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Step 8: Final verification
DO $$
DECLARE
    total_items          integer;
    items_with_allergens integer;
    validation_result    boolean;
    rec                  record;      -- <-- added
BEGIN
    SELECT COUNT(*) INTO total_items FROM menu_items;
    SELECT COUNT(*) INTO items_with_allergens
    FROM menu_items
    WHERE array_length(allergens, 1) > 0;

    RAISE NOTICE '=== MIGRATION SUMMARY ===';
    RAISE NOTICE 'Total menu items: %', total_items;
    RAISE NOTICE 'Items with allergens: %', items_with_allergens;

    -- Test validation function
    SELECT validate_new_allergens(ARRAY['glutenhaltige', 'milch', 'koffein'])
    INTO validation_result;
    RAISE NOTICE 'Validation test result: %', validation_result;

    -- Show sample of migrated data
    RAISE NOTICE '=== SAMPLE MIGRATED DATA ===';
    FOR rec IN
        SELECT id, name, allergens
        FROM menu_items
        WHERE array_length(allergens, 1) > 0
        LIMIT 5
    LOOP
        RAISE NOTICE 'Item: % - Allergens: %', rec.name, rec.allergens;
    END LOOP;

    RAISE NOTICE '=== MIGRATION COMPLETED SUCCESSFULLY ===';
END $$;

COMMIT;

-- Instructions:
-- 1. Run this script in your database
-- 2. The script will backup existing data, migrate allergen values, and set up new constraints
-- 3. Check the NOTICE messages for migration details
-- 4. Your application should now work with the new allergen system
-- 5. The backup table 'allergen_migration_backup' contains your original data if needed
