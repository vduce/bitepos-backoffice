-- Debug blog image display issues
-- This script investigates why blog images aren't showing on the front website

DO $$
BEGIN
    RAISE NOTICE '=== BLOG IMAGE DISPLAY DIAGNOSTICS ===';
    RAISE NOTICE 'Timestamp: %', NOW();
END $$;

-- Check blog-images bucket exists and is accessible
DO $$
DECLARE
    bucket_exists BOOLEAN := FALSE;
    bucket_record RECORD;
BEGIN
    RAISE NOTICE '=== CHECKING BLOG-IMAGES BUCKET ===';
    
    SELECT * INTO bucket_record 
    FROM storage.buckets 
    WHERE name = 'blog-images' OR id = 'blog-images';
    
    IF FOUND THEN
        bucket_exists := TRUE;
        RAISE NOTICE 'Blog-images bucket found:';
        RAISE NOTICE '  ID: %', bucket_record.id;
        RAISE NOTICE '  Name: %', bucket_record.name;
        RAISE NOTICE '  Public: %', bucket_record.public;
        RAISE NOTICE '  File size limit: %', bucket_record.file_size_limit;
        RAISE NOTICE '  Allowed MIME types: %', bucket_record.allowed_mime_types;
        RAISE NOTICE '  Created: %', bucket_record.created_at;
    ELSE
        RAISE NOTICE 'Blog-images bucket NOT FOUND';
    END IF;
END $$;

-- Check if there are any uploaded images in the bucket
DO $$
DECLARE
    object_count INTEGER := 0;
    object_record RECORD;
BEGIN
    RAISE NOTICE '=== CHECKING UPLOADED IMAGES ===';
    
    BEGIN
        SELECT COUNT(*) INTO object_count 
        FROM storage.objects 
        WHERE bucket_id = 'blog-images';
        
        RAISE NOTICE 'Total images in blog-images bucket: %', object_count;
        
        IF object_count > 0 THEN
            RAISE NOTICE 'Recent uploaded images:';
            FOR object_record IN 
                SELECT name, id, created_at, updated_at, last_accessed_at, metadata
                FROM storage.objects 
                WHERE bucket_id = 'blog-images'
                ORDER BY created_at DESC
                LIMIT 10
            LOOP
                RAISE NOTICE '  Image: % (ID: %, Created: %)', 
                    object_record.name, object_record.id, object_record.created_at;
            END LOOP;
        ELSE
            RAISE NOTICE 'No images found in blog-images bucket';
        END IF;
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Error checking storage objects: %', SQLERRM;
    END;
END $$;

-- Check blog posts and their featured images
DO $$
DECLARE
    blog_count INTEGER := 0;
    blog_record RECORD;
BEGIN
    RAISE NOTICE '=== CHECKING BLOG POSTS AND IMAGES ===';
    
    BEGIN
        SELECT COUNT(*) INTO blog_count FROM blogs;
        RAISE NOTICE 'Total blog posts: %', blog_count;
        
        IF blog_count > 0 THEN
            RAISE NOTICE 'Blog posts with featured images:';
            FOR blog_record IN 
                SELECT id, title, featured_image, featured_image_url, status, created_at
                FROM blogs 
                WHERE featured_image IS NOT NULL OR featured_image_url IS NOT NULL
                ORDER BY created_at DESC
                LIMIT 10
            LOOP
                RAISE NOTICE '  Blog: "%" (ID: %)', blog_record.title, blog_record.id;
                RAISE NOTICE '    Featured image: %', COALESCE(blog_record.featured_image, 'NULL');
                RAISE NOTICE '    Featured image URL: %', COALESCE(blog_record.featured_image_url, 'NULL');
                RAISE NOTICE '    Status: %', blog_record.status;
                RAISE NOTICE '    Created: %', blog_record.created_at;
                RAISE NOTICE '    ---';
            END LOOP;
        ELSE
            RAISE NOTICE 'No blog posts found';
        END IF;
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Error checking blog posts: %', SQLERRM;
    END;
END $$;

-- Check RLS policies on storage.objects for public access
DO $$
DECLARE
    policy_record RECORD;
    policy_count INTEGER := 0;
BEGIN
    RAISE NOTICE '=== CHECKING STORAGE RLS POLICIES ===';
    
    FOR policy_record IN 
        SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
        FROM pg_policies 
        WHERE schemaname = 'storage' AND tablename = 'objects'
        ORDER BY policyname
    LOOP
        policy_count := policy_count + 1;
        RAISE NOTICE 'Policy %: % (%) for % on %', 
            policy_count, policy_record.policyname, policy_record.permissive, 
            policy_record.roles, policy_record.cmd;
        RAISE NOTICE '  Condition: %', COALESCE(policy_record.qual, 'No condition');
    END LOOP;
    
    IF policy_count = 0 THEN
        RAISE NOTICE 'No RLS policies found on storage.objects - this may prevent public access';
    ELSE
        RAISE NOTICE 'Total storage.objects policies: %', policy_count;
    END IF;
END $$;

-- Test public URL generation for existing images
DO $$
DECLARE
    test_image_name TEXT;
    expected_url TEXT;
    supabase_url TEXT := current_setting('app.settings.supabase_url', true);
BEGIN
    RAISE NOTICE '=== TESTING PUBLIC URL GENERATION ===';
    
    -- Get a sample image name
    SELECT name INTO test_image_name 
    FROM storage.objects 
    WHERE bucket_id = 'blog-images' 
    LIMIT 1;
    
    IF test_image_name IS NOT NULL THEN
        -- Generate expected public URL format
        IF supabase_url IS NOT NULL THEN
            expected_url := supabase_url || '/storage/v1/object/public/blog-images/' || test_image_name;
            RAISE NOTICE 'Sample image: %', test_image_name;
            RAISE NOTICE 'Expected public URL: %', expected_url;
        ELSE
            RAISE NOTICE 'Sample image: %', test_image_name;
            RAISE NOTICE 'Cannot generate URL - Supabase URL not configured';
        END IF;
    ELSE
        RAISE NOTICE 'No sample images found to test URL generation';
    END IF;
END $$;

-- Check if blogs table has the correct image columns
DO $$
DECLARE
    column_exists BOOLEAN;
BEGIN
    RAISE NOTICE '=== CHECKING BLOG TABLE STRUCTURE ===';
    
    -- Check for featured_image column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'featured_image'
    ) INTO column_exists;
    RAISE NOTICE 'featured_image column exists: %', column_exists;
    
    -- Check for featured_image_url column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'featured_image_url'
    ) INTO column_exists;
    RAISE NOTICE 'featured_image_url column exists: %', column_exists;
    
    -- List all columns in blogs table
    RAISE NOTICE 'All columns in blogs table:';
    FOR column_record IN 
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'blogs'
        ORDER BY ordinal_position
    LOOP
        RAISE NOTICE '  %: % (nullable: %, default: %)', 
            column_record.column_name, column_record.data_type, 
            column_record.is_nullable, COALESCE(column_record.column_default, 'none');
    END LOOP;
END $$;

-- Final summary and recommendations
DO $$
BEGIN
    RAISE NOTICE '=== DIAGNOSTIC SUMMARY ===';
    RAISE NOTICE 'Common causes for blog images not displaying:';
    RAISE NOTICE '1. Blog-images bucket does not exist or is not public';
    RAISE NOTICE '2. Images are uploaded but URLs are not stored correctly in blogs table';
    RAISE NOTICE '3. RLS policies prevent public access to images';
    RAISE NOTICE '4. Frontend is using wrong URL format or missing image data';
    RAISE NOTICE '5. CORS issues preventing image loading';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Run fix script: scripts/175-fix-blog-image-display.sql';
    RAISE NOTICE '2. Check frontend blog components for correct image URL usage';
    RAISE NOTICE '3. Verify image upload process stores URLs correctly';
END $$;
