-- Debug script to check user records and relationships
-- This helps identify any issues with user data

-- Check auth.users table
SELECT 
    'auth.users' as table_name,
    id,
    email,
    email_confirmed_at,
    created_at,
    updated_at
FROM auth.users 
WHERE email = 'chintanp@gmail.com';

-- Check custom users table
SELECT 
    'users' as table_name,
    id,
    email,
    first_name,
    last_name,
    role,
    is_active,
    email_verified,
    setup_completed,
    restaurant_id,
    created_at,
    updated_at
FROM users 
WHERE email = 'chintanp@gmail.com';

-- Check restaurants table
SELECT 
    'restaurants' as table_name,
    r.id,
    r.name,
    r.email,
    r.subdomain,
    r.subscription_plan,
    r.is_active,
    r.created_at
FROM restaurants r
JOIN users u ON u.restaurant_id = r.id
WHERE u.email = 'chintanp@gmail.com';

-- Check for orphaned records
SELECT 
    'orphaned_users' as issue_type,
    COUNT(*) as count
FROM users 
WHERE restaurant_id IS NOT NULL 
AND restaurant_id NOT IN (SELECT id FROM restaurants);

-- Check for users without auth records
SELECT 
    'users_without_auth' as issue_type,
    COUNT(*) as count
FROM users 
WHERE id NOT IN (SELECT id FROM auth.users);

-- Summary
SELECT 
    'summary' as type,
    (SELECT COUNT(*) FROM auth.users WHERE email = 'chintanp@gmail.com') as auth_users_count,
    (SELECT COUNT(*) FROM users WHERE email = 'chintanp@gmail.com') as custom_users_count,
    (SELECT COUNT(*) FROM restaurants r JOIN users u ON u.restaurant_id = r.id WHERE u.email = 'chintanp@gmail.com') as restaurants_count;
