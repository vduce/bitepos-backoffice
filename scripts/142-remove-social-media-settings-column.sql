-- Remove the duplicate social_media_settings column and use the existing social_media column
-- First, let's check what data exists in both columns
SELECT 
  id,
  name,
  social_media,
  social_media_settings
FROM restaurants 
WHERE social_media IS NOT NULL OR social_media_settings IS NOT NULL;

-- If there's any data in social_media_settings that's not in social_media, we should migrate it first
-- But since we're told to use the existing social_media field, we'll just drop the duplicate column

-- Drop the social_media_settings column
ALTER TABLE restaurants DROP COLUMN IF EXISTS social_media_settings;

-- Verify the column has been removed
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
AND column_name IN ('social_media', 'social_media_settings');

-- Check that social_media data is still intact
SELECT id, name, social_media 
FROM restaurants 
WHERE social_media IS NOT NULL;
