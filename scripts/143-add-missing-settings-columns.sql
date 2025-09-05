-- Add missing columns to restaurants table for settings page functionality

-- Add cover_image_url column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'cover_image_url') THEN
        ALTER TABLE restaurants ADD COLUMN cover_image_url TEXT;
    END IF;
END $$;

-- Add social_media column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'social_media') THEN
        ALTER TABLE restaurants ADD COLUMN social_media JSONB DEFAULT '{"facebook": "", "instagram": "", "twitter": "", "linkedin": ""}'::jsonb;
    END IF;
END $$;

-- Add subdomain column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'subdomain') THEN
        ALTER TABLE restaurants ADD COLUMN subdomain TEXT UNIQUE;
    END IF;
END $$;

-- Add setup_completed column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'setup_completed') THEN
        ALTER TABLE restaurants ADD COLUMN setup_completed BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Add description column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'description') THEN
        ALTER TABLE restaurants ADD COLUMN description TEXT;
    END IF;
END $$;

-- Add cuisine_type column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'cuisine_type') THEN
        ALTER TABLE restaurants ADD COLUMN cuisine_type TEXT;
    END IF;
END $$;

-- Update business_hours structure for existing restaurants
UPDATE restaurants 
SET business_hours = '{
  "monday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "tuesday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "wednesday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "thursday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "friday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "saturday": {"morning": {"open": "11:00", "close": "14:00", "closed": false}, "evening": {"open": "17:00", "close": "22:00", "closed": false}},
  "sunday": {"morning": {"open": "11:00", "close": "14:00", "closed": true}, "evening": {"open": "17:00", "close": "22:00", "closed": true}}
}'::jsonb
WHERE business_hours IS NULL OR business_hours = '{}'::jsonb;

-- Update social_media for existing restaurants
UPDATE restaurants 
SET social_media = '{"facebook": "", "instagram": "", "twitter": "", "linkedin": ""}'::jsonb
WHERE social_media IS NULL;

-- Add index on subdomain for better performance
CREATE INDEX IF NOT EXISTS idx_restaurants_subdomain ON restaurants(subdomain);

-- Set default values for existing restaurants
UPDATE restaurants 
SET 
  description = COALESCE(description, ''),
  cuisine_type = COALESCE(cuisine_type, 'other'),
  setup_completed = COALESCE(setup_completed, false)
WHERE description IS NULL OR cuisine_type IS NULL OR setup_completed IS NULL;
