-- Check the actual enum values for user_role
SELECT 
    t.typname AS enum_name,
    e.enumlabel AS enum_value
FROM 
    pg_type t 
    JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE 
    t.typname = 'user_role'
ORDER BY 
    e.enumsortorder;

-- Also check the users table structure
\d users;

-- Check existing users and their roles
SELECT id, email, role, created_at FROM users LIMIT 5;
