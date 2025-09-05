-- Check the actual database structure to understand what we're working with
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
    AND table_name IN ('restaurants', 'users', 'menu_categories', 'restaurant_tables')
ORDER BY table_name, ordinal_position;

-- Check if there are any existing functions
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
AND (routine_name LIKE '%restaurant%' OR routine_name LIKE '%user%');

-- Check existing policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Check RLS status
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('restaurants', 'users', 'menu_categories', 'restaurant_tables')
ORDER BY tablename;
