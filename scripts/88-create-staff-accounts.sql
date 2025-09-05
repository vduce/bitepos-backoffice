-- Create proper staff accounts for testing
-- First, let's check what restaurants exist
SELECT 'Available restaurants:' as info;
SELECT id, name, user_id FROM restaurants WHERE is_active = true;

-- Delete any existing test staff accounts to start fresh
DELETE FROM users WHERE email IN ('waiter@test.com', 'chef@test.com', 'staff1@test.com', 'staff2@test.com');

-- Create test staff accounts
-- Get the first active restaurant ID
DO $$
DECLARE
    restaurant_uuid UUID;
BEGIN
    -- Get first active restaurant
    SELECT id INTO restaurant_uuid FROM restaurants WHERE is_active = true LIMIT 1;
    
    IF restaurant_uuid IS NOT NULL THEN
        -- Create waiter account
        INSERT INTO users (
            id,
            email, 
            password_hash, 
            first_name, 
            last_name, 
            role, 
            restaurant_id, 
            is_active,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            'waiter@test.com',
            'password123',
            'Test',
            'Waiter',
            'waiter',
            restaurant_uuid,
            true,
            NOW(),
            NOW()
        );
        
        -- Create chef account
        INSERT INTO users (
            id,
            email, 
            password_hash, 
            first_name, 
            last_name, 
            role, 
            restaurant_id, 
            is_active,
            created_at,
            updated_at
        ) VALUES (
            gen_random_uuid(),
            'chef@test.com',
            'password123',
            'Test',
            'Chef',
            'chef',
            restaurant_uuid,
            true,
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Created staff accounts for restaurant: %', restaurant_uuid;
    ELSE
        RAISE NOTICE 'No active restaurants found!';
    END IF;
END $$;

-- Verify the accounts were created
SELECT 'Created staff accounts:' as info;
SELECT 
    email, 
    role, 
    first_name, 
    last_name, 
    is_active, 
    restaurant_id,
    password_hash
FROM users 
WHERE email IN ('waiter@test.com', 'chef@test.com')
ORDER BY role;

-- Show restaurant info for the staff
SELECT 'Restaurant details for staff:' as info;
SELECT 
    u.email,
    u.role,
    r.name as restaurant_name,
    r.id as restaurant_id
FROM users u
JOIN restaurants r ON u.restaurant_id = r.id
WHERE u.email IN ('waiter@test.com', 'chef@test.com');
