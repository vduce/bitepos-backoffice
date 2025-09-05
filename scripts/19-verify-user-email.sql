-- Script to verify email for chintanp@yopmail.com

-- First, check if the user exists in auth.users
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    updated_at
FROM auth.users 
WHERE email = 'chintanp@yopmail.com';

-- Check if user exists in our users table
SELECT 
    id,
    email,
    first_name,
    last_name,
    role,
    setup_completed,
    email_verified,
    is_active,
    created_at
FROM users 
WHERE email = 'chintanp@yopmail.com';

-- Update the auth.users table to verify the email
UPDATE auth.users 
SET 
    email_confirmed_at = NOW(),
    updated_at = NOW()
WHERE email = 'chintanp@yopmail.com';

-- If user exists in our users table, update their verification status
UPDATE users 
SET 
    email_verified = TRUE,
    is_active = TRUE,
    updated_at = NOW()
WHERE email = 'chintanp@yopmail.com';

-- Show final status
SELECT 
    'Auth User' as table_name,
    id,
    email,
    email_confirmed_at,
    created_at
FROM auth.users 
WHERE email = 'chintanp@yopmail.com'

UNION ALL

SELECT 
    'Users Table' as table_name,
    id::text,
    email,
    CASE WHEN email_verified THEN created_at ELSE NULL END as email_confirmed_at,
    created_at
FROM users 
WHERE email = 'chintanp@yopmail.com';
