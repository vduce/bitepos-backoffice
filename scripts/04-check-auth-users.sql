-- Check Supabase Auth Users Table
-- This script helps verify the auth.users table in Supabase

-- Check if the user exists in Supabase auth.users table
-- Note: You may need to run this in the Supabase SQL Editor with proper permissions

SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    updated_at,
    last_sign_in_at
FROM auth.users 
WHERE email = 'chintanp@yopmail.com';

-- If the user exists in auth.users but email_confirmed_at is null, update it
UPDATE auth.users 
SET 
    email_confirmed_at = NOW(),
    updated_at = NOW()
WHERE email = 'chintanp@yopmail.com' 
AND email_confirmed_at IS NULL;

-- Verify the auth user is now confirmed
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    updated_at
FROM auth.users 
WHERE email = 'chintanp@yopmail.com';
