-- Debug the staff login issue - check what's actually in the database
-- vs what the staff session is storing

-- First, let's see the actual user_role enum values
SELECT 
    'Available user roles:' as section,
    unnest(enum_range(NULL::user_role)) as role_value;

-- Check the actual restaurants table structure
SELECT 
    'Restaurants table structure:' as section,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
ORDER BY ordinal_position;

-- First, let's see all users in the database
SELECT 
    'All users in database:' as section,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified,
    created_at
FROM users 
ORDER BY created_at DESC
LIMIT 20;

-- Check if there are any staff members at all
SELECT 
    'Staff members only:' as section,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active
FROM users 
WHERE role IN ('waiter', 'chef')
ORDER BY created_at DESC;

-- Check if the specific failing ID exists anywhere
SELECT 
    'Searching for specific ID:' as section,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id
FROM users 
WHERE id::text LIKE '%d8634084%' OR id::text LIKE '%781e62917a26%';

-- Check the EXACT ID that's failing now
SELECT 
    'Searching for current failing ID:' as section,
    id,
    email,
    first_name,
    last_name,
    role,
    restaurant_id,
    is_active,
    email_verified
FROM users 
WHERE id = '54691360-ec3d-4c35-97cb-917a32dc77f1';

-- Check auth.users table to see if there's a mismatch
SELECT 
    'Auth users table:' as section,
    id,
    email,
    created_at,
    email_confirmed_at,
    last_sign_in_at
FROM auth.users 
ORDER BY created_at DESC
LIMIT 10;

-- Check if there are orders without proper staff references
SELECT 
    'Orders with staff references:' as section,
    id,
    staff_id,
    customer_name,
    order_status,
    created_at
FROM orders 
WHERE staff_id IS NOT NULL
ORDER BY created_at DESC
LIMIT 10;

-- Check if there are any orders at all
SELECT 
    'All recent orders:' as section,
    id,
    restaurant_id,
    staff_id,
    customer_name,
    order_status,
    total_amount,
    created_at
FROM orders 
ORDER BY created_at DESC
LIMIT 10;

-- Check restaurants table structure and data
SELECT 
    'Restaurants data:' as section,
    id,
    name,
    user_id,
    created_at
FROM restaurants
ORDER BY created_at DESC
LIMIT 5;
