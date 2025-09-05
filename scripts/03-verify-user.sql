-- Manual User Verification Script
-- This script manually verifies a user account when email verification is not available

-- First, let's check if the user exists and their current verification status
SELECT 
    u.id,
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.email_verified,
    u.is_active,
    r.name as restaurant_name,
    r.subscription_plan
FROM users u
LEFT JOIN restaurants r ON u.restaurant_id = r.id
WHERE u.email = 'chintanp@yopmail.com';

-- Verify the user account by setting email_verified to true
UPDATE users 
SET 
    email_verified = true,
    is_active = true,
    updated_at = NOW()
WHERE email = 'chintanp@yopmail.com';

-- Also ensure the restaurant is active
UPDATE restaurants 
SET 
    subscription_status = 'active',
    updated_at = NOW()
WHERE id IN (
    SELECT restaurant_id 
    FROM users 
    WHERE email = 'chintanp@yopmail.com'
);

-- Verify the changes were applied
SELECT 
    u.id,
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.email_verified,
    u.is_active,
    u.created_at,
    r.name as restaurant_name,
    r.subscription_plan,
    r.subscription_status
FROM users u
LEFT JOIN restaurants r ON u.restaurant_id = r.id
WHERE u.email = 'chintanp@yopmail.com';

-- Optional: Check if there are any other unverified users
SELECT 
    email,
    first_name,
    last_name,
    email_verified,
    is_active,
    created_at
FROM users 
WHERE email_verified = false
ORDER BY created_at DESC;
