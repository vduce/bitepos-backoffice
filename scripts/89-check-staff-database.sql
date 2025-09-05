-- Debug staff accounts and database structure
SELECT 'Current database structure check:' as info;

-- Check users table structure
SELECT 'Users table columns:' as info;
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

-- Check all users
SELECT 'All users in database:' as info;
SELECT id, email, role, first_name, last_name, is_active, restaurant_id, password_hash
FROM users 
ORDER BY role, email;

-- Check restaurants table structure
SELECT 'Restaurants table columns:' as info;
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'restaurants' 
ORDER BY ordinal_position;

-- Check restaurants data
SELECT 'Active restaurants:' as info;
SELECT id, name, is_active, created_at
FROM restaurants 
WHERE is_active = true
ORDER BY created_at;

-- Check for staff users specifically
SELECT 'Staff users only:' as info;
SELECT id, email, role, first_name, last_name, is_active, restaurant_id, password_hash
FROM users 
WHERE role IN ('waiter', 'chef')
ORDER BY role, email;

-- Check for test accounts
SELECT 'Test accounts check:' as info;
SELECT email, role, first_name, last_name, is_active, restaurant_id,
       CASE WHEN password_hash IS NOT NULL THEN 'HAS_PASSWORD' ELSE 'NO_PASSWORD' END as password_status
FROM users 
WHERE email IN ('waiter@test.com', 'chef@test.com');

-- Create test staff accounts if they don't exist
INSERT INTO users (email, password_hash, first_name, last_name, role, restaurant_id, is_active)
SELECT 
    'waiter@test.com',
    'password123',
    'Test',
    'Waiter',
    'waiter',
    r.id,
    true
FROM restaurants r 
WHERE r.is_active = true 
LIMIT 1
ON CONFLICT (email) DO NOTHING;

INSERT INTO users (email, password_hash, first_name, last_name, role, restaurant_id, is_active)
SELECT 
    'chef@test.com',
    'password123',
    'Test',
    'Chef',
    'chef',
    r.id,
    true
FROM restaurants r 
WHERE r.is_active = true 
LIMIT 1
ON CONFLICT (email) DO NOTHING;

-- Verify test accounts were created
SELECT 'Verification - Test accounts after creation:' as info;
SELECT email, role, first_name, last_name, is_active, restaurant_id,
       CASE WHEN password_hash IS NOT NULL THEN 'HAS_PASSWORD' ELSE 'NO_PASSWORD' END as password_status
FROM users 
WHERE email IN ('waiter@test.com', 'chef@test.com');
