-- Check the valid enum values for user_role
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
SELECT 
    column_name, 
    data_type, 
    udt_name,
    is_nullable,
    column_default
FROM 
    information_schema.columns 
WHERE 
    table_name = 'users' 
    AND table_schema = 'public'
ORDER BY 
    ordinal_position;
