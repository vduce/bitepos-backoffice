-- Debug staff accounts in the database
SELECT 'Checking users table structure:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

SELECT 'All users in database:' as info;
SELECT id, email, role, first_name, last_name, is_active, restaurant_id, password_hash
FROM users 
ORDER BY role, email;

SELECT 'Staff users only:' as info;
SELECT id, email, role, first_name, last_name, is_active, restaurant_id, password_hash
FROM users 
WHERE role IN ('waiter', 'chef')
ORDER BY role, email;

SELECT 'Restaurants table:' as info;
SELECT id, name, is_active
FROM restaurants
WHERE is_active = true;
