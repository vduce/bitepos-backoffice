-- Add settings columns to restaurants table
ALTER TABLE restaurants 
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS business_hours JSONB DEFAULT '{
  "monday": {"open": "09:00", "close": "22:00", "closed": false},
  "tuesday": {"open": "09:00", "close": "22:00", "closed": false},
  "wednesday": {"open": "09:00", "close": "22:00", "closed": false},
  "thursday": {"open": "09:00", "close": "22:00", "closed": false},
  "friday": {"open": "09:00", "close": "23:00", "closed": false},
  "saturday": {"open": "10:00", "close": "23:00", "closed": false},
  "sunday": {"open": "10:00", "close": "21:00", "closed": false}
}'::jsonb,
ADD COLUMN IF NOT EXISTS payment_settings JSONB DEFAULT '{
  "acceptCash": true,
  "acceptCard": true,
  "acceptDigital": true,
  "taxRate": 8.5,
  "serviceCharge": 0
}'::jsonb,
ADD COLUMN IF NOT EXISTS notification_settings JSONB DEFAULT '{
  "newOrders": true,
  "lowStock": true,
  "customerReviews": true,
  "emailNotifications": true,
  "smsNotifications": false
}'::jsonb,
ADD COLUMN IF NOT EXISTS primary_color VARCHAR(7) DEFAULT '#FF6B35',
ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(7) DEFAULT '#FF8C42';

-- Update existing restaurants with default values if they don't have them
UPDATE restaurants 
SET business_hours = '{
  "monday": {"open": "09:00", "close": "22:00", "closed": false},
  "tuesday": {"open": "09:00", "close": "22:00", "closed": false},
  "wednesday": {"open": "09:00", "close": "22:00", "closed": false},
  "thursday": {"open": "09:00", "close": "22:00", "closed": false},
  "friday": {"open": "09:00", "close": "23:00", "closed": false},
  "saturday": {"open": "10:00", "close": "23:00", "closed": false},
  "sunday": {"open": "10:00", "close": "21:00", "closed": false}
}'::jsonb
WHERE business_hours IS NULL OR business_hours = '{}'::jsonb;

UPDATE restaurants 
SET payment_settings = '{
  "acceptCash": true,
  "acceptCard": true,
  "acceptDigital": true,
  "taxRate": 8.5,
  "serviceCharge": 0
}'::jsonb
WHERE payment_settings IS NULL OR payment_settings = '{}'::jsonb;

UPDATE restaurants 
SET notification_settings = '{
  "newOrders": true,
  "lowStock": true,
  "customerReviews": true,
  "emailNotifications": true,
  "smsNotifications": false
}'::jsonb
WHERE notification_settings IS NULL OR notification_settings = '{}'::jsonb;
