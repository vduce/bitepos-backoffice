-- Fix the specific staff member that's failing verification
-- Update the staff member to have proper email verification and active status

-- First, let's see what we have for this specific ID
SELECT 
    'Current staff member data:' as info,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified,
    password_hash IS NOT NULL as has_password
FROM users 
WHERE id = 'ea87a31c-539c-49e1-93a9-55a94fa46acb';

-- Update this staff member to be properly verified and active
UPDATE users 
SET 
    is_active = true,
    email_verified = true,
    updated_at = NOW()
WHERE id = 'ea87a31c-539c-49e1-93a9-55a94fa46acb';

-- If the user doesn't exist or has wrong role, let's check all users with similar ID pattern
SELECT 
    'Users with similar ID pattern:' as info,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified
FROM users 
WHERE id::text LIKE 'ea87a31c%';

-- If they exist but have wrong role, update it to waiter
UPDATE users 
SET 
    role = 'waiter'::user_role,
    is_active = true,
    email_verified = true,
    updated_at = NOW()
WHERE id = 'ea87a31c-539c-49e1-93a9-55a94fa46acb'
AND role NOT IN ('waiter', 'chef');

-- Show the result after update
SELECT 
    'Updated staff member data:' as info,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified
FROM users 
WHERE id = 'ea87a31c-539c-49e1-93a9-55a94fa46acb';

-- If the user still doesn't exist, let's see all staff members
SELECT 
    'All staff members in database:' as info,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active
FROM users 
WHERE role IN ('waiter', 'chef')
ORDER BY created_at DESC
LIMIT 10;
