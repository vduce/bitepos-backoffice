-- Fix table constraints to allow proper data insertion
-- This addresses NOT NULL constraints that prevent user creation

-- Fix users table constraints
ALTER TABLE users ALTER COLUMN first_name DROP NOT NULL;
ALTER TABLE users ALTER COLUMN last_name DROP NOT NULL;
ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

-- Fix restaurants table constraints
ALTER TABLE restaurants ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE restaurants ALTER COLUMN address DROP NOT NULL;
ALTER TABLE restaurants ALTER COLUMN city DROP NOT NULL;
ALTER TABLE restaurants ALTER COLUMN postal_code DROP NOT NULL;

-- Fix menu_categories table constraints
ALTER TABLE menu_categories ALTER COLUMN name_en DROP NOT NULL;
ALTER TABLE menu_categories ALTER COLUMN description DROP NOT NULL;

-- Fix menu_items table constraints
ALTER TABLE menu_items ALTER COLUMN description DROP NOT NULL;
ALTER TABLE menu_items ALTER COLUMN image_url DROP NOT NULL;
ALTER TABLE menu_items ALTER COLUMN allergens DROP NOT NULL;
ALTER TABLE menu_items ALTER COLUMN nutritional_info DROP NOT NULL;

-- Fix restaurant_tables table constraints
ALTER TABLE restaurant_tables ALTER COLUMN qr_code_url DROP NOT NULL;
ALTER TABLE restaurant_tables ALTER COLUMN location_description DROP NOT NULL;

-- Add default values where appropriate
ALTER TABLE users ALTER COLUMN first_name SET DEFAULT '';
ALTER TABLE users ALTER COLUMN last_name SET DEFAULT '';
ALTER TABLE users ALTER COLUMN phone SET DEFAULT '';
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'restaurant_owner';
ALTER TABLE users ALTER COLUMN is_active SET DEFAULT true;
ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT true;
ALTER TABLE users ALTER COLUMN setup_completed SET DEFAULT false;

-- Update existing records with empty strings to NULL for optional fields
UPDATE users SET first_name = NULL WHERE first_name = '';
UPDATE users SET last_name = NULL WHERE last_name = '';
UPDATE users SET phone = NULL WHERE phone = '';
UPDATE restaurants SET phone = NULL WHERE phone = '';
UPDATE restaurants SET address = NULL WHERE address = '';
UPDATE restaurants SET city = NULL WHERE city = '';
UPDATE restaurants SET postal_code = NULL WHERE postal_code = '';
