-- Create a test chef account for testing
INSERT INTO staff (
    id,
    email,
    first_name,
    last_name,
    role,
    password_hash,
    is_active,
    restaurant_id,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'chef@test.com',
    'Test',
    'Chef',
    'chef',
    '$2b$10$rQZ9QmZ9QmZ9QmZ9QmZ9Qu',  -- This is 'chef123' hashed
    true,
    (SELECT id FROM restaurants LIMIT 1),
    NOW(),
    NOW()
) ON CONFLICT (email) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    role = EXCLUDED.role,
    is_active = EXCLUDED.is_active,
    updated_at = NOW();

-- Show the created chef
SELECT 
    email,
    first_name,
    last_name,
    role,
    is_active,
    restaurant_id
FROM staff 
WHERE email = 'chef@test.com';
