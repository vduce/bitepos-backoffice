-- Add cuisine_type column to restaurants table
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS cuisine_type VARCHAR(100);

-- Update existing restaurants with a default value
UPDATE restaurants 
SET cuisine_type = 'International' 
WHERE cuisine_type IS NULL;
