-- Fix password_hash constraint in users table
-- Since we use Supabase auth.users for password storage, our users table doesn't need password_hash

-- Make password_hash column nullable
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

-- Update any existing records that might have empty password_hash
UPDATE users SET password_hash = NULL WHERE password_hash = '';

-- Add comment to clarify the column purpose
COMMENT ON COLUMN users.password_hash IS 'Legacy column - passwords are stored in auth.users table';
