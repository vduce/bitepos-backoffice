-- Debug script to investigate blog-images bucket visibility issues
-- This script checks the current state of storage buckets and policies

-- Check if blog-images bucket exists
DO $$
DECLARE
    bucket_count INTEGER;
    bucket_record RECORD;
BEGIN
    RAISE NOTICE '=== DEBUGGING BLOG-IMAGES BUCKET VISIBILITY ===';
    
    -- Count buckets with blog-images name/id
    SELECT COUNT(*) INTO bucket_count 
    FROM storage.buckets 
    WHERE id = 'blog-images' OR name = 'blog-images';
    
    RAISE NOTICE 'Found % buckets matching blog-images', bucket_count;
    
    -- List all existing buckets
    RAISE NOTICE '=== ALL EXISTING BUCKETS ===';
    FOR bucket_record IN 
        SELECT id, name, public, file_size_limit, allowed_mime_types, created_at
        FROM storage.buckets 
        ORDER BY created_at DESC
    LOOP
        RAISE NOTICE 'Bucket: ID=%, Name=%, Public=%, Size Limit=%, MIME Types=%', 
            bucket_record.id, 
            bucket_record.name, 
            bucket_record.public, 
            bucket_record.file_size_limit,
            bucket_record.allowed_mime_types;
    END LOOP;
    
    -- Check if blog-images bucket exists specifically
    IF EXISTS(SELECT 1 FROM storage.buckets WHERE id = 'blog-images') THEN
        SELECT * INTO bucket_record FROM storage.buckets WHERE id = 'blog-images';
        RAISE NOTICE '=== BLOG-IMAGES BUCKET FOUND ===';
        RAISE NOTICE 'Details: ID=%, Name=%, Public=%, Size Limit=%', 
            bucket_record.id, bucket_record.name, bucket_record.public, bucket_record.file_size_limit;
    ELSE
        RAISE NOTICE '=== BLOG-IMAGES BUCKET NOT FOUND ===';
    END IF;
    
    -- Check RLS policies on storage.objects
    RAISE NOTICE '=== CHECKING RLS POLICIES ===';
    IF EXISTS(
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname LIKE '%blog%'
    ) THEN
        RAISE NOTICE 'Blog-related RLS policies found on storage.objects';
    ELSE
        RAISE NOTICE 'No blog-related RLS policies found on storage.objects';
    END IF;
    
    -- Check current user permissions
    RAISE NOTICE '=== CHECKING CURRENT USER PERMISSIONS ===';
    RAISE NOTICE 'Current user: %', current_user;
    RAISE NOTICE 'Current role: %', current_role;
    
END $$;

-- List all policies on storage.objects for debugging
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
WHERE schemaname = 'storage' 
AND tablename = 'objects'
ORDER BY policyname;
