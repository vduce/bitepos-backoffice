-- Fix blog image display issues
-- This script ensures images uploaded through back office display on front website

DO $$
BEGIN
    RAISE NOTICE '=== FIXING BLOG IMAGE DISPLAY ISSUES ===';
    RAISE NOTICE 'Timestamp: %', NOW();
END $$;

-- Ensure blog-images bucket exists and is properly configured
DO $$
DECLARE
    bucket_exists BOOLEAN := FALSE;
BEGIN
    RAISE NOTICE '=== ENSURING BLOG-IMAGES BUCKET CONFIGURATION ===';
    
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'blog-images') INTO bucket_exists;
    
    IF NOT bucket_exists THEN
        RAISE NOTICE 'Creating blog-images bucket...';
        BEGIN
            INSERT INTO storage.buckets (
                id, name, public, file_size_limit, allowed_mime_types, created_at, updated_at
            ) VALUES (
                'blog-images',
                'blog-images',
                true, -- Must be public for front-end access
                5242880, -- 5MB
                ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
                NOW(),
                NOW()
            );
            RAISE NOTICE 'Blog-images bucket created successfully';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Failed to create bucket: %', SQLERRM;
        END;
    ELSE
        -- Ensure existing bucket is public
        UPDATE storage.buckets 
        SET public = true, updated_at = NOW()
        WHERE name = 'blog-images' AND public = false;
        
        IF FOUND THEN
            RAISE NOTICE 'Updated blog-images bucket to be public';
        ELSE
            RAISE NOTICE 'Blog-images bucket already exists and is public';
        END IF;
    END IF;
END $$;

-- Create comprehensive RLS policies for public image access
DO $$
BEGIN
    RAISE NOTICE '=== SETTING UP PUBLIC ACCESS POLICIES ===';
    
    -- Drop existing policies to avoid conflicts
    DROP POLICY IF EXISTS "Public read access for blog images" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_public_read" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_read" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_insert" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_update" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_delete" ON storage.objects;
    
    -- Create public read policy for blog images (most important for front-end display)
    BEGIN
        CREATE POLICY "Public read access for blog images" ON storage.objects
            FOR SELECT TO public
            USING (bucket_id = 'blog-images');
        RAISE NOTICE 'Created public read policy for blog images';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to create public read policy: %', SQLERRM;
    END;
    
    -- Create authenticated user upload policy
    BEGIN
        CREATE POLICY "Authenticated users can upload blog images" ON storage.objects
            FOR INSERT TO authenticated
            WITH CHECK (bucket_id = 'blog-images');
        RAISE NOTICE 'Created authenticated upload policy';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to create upload policy: %', SQLERRM;
    END;
    
    -- Create authenticated user update policy
    BEGIN
        CREATE POLICY "Authenticated users can update blog images" ON storage.objects
            FOR UPDATE TO authenticated
            USING (bucket_id = 'blog-images');
        RAISE NOTICE 'Created authenticated update policy';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to create update policy: %', SQLERRM;
    END;
    
    -- Create authenticated user delete policy
    BEGIN
        CREATE POLICY "Authenticated users can delete blog images" ON storage.objects
            FOR DELETE TO authenticated
            USING (bucket_id = 'blog-images');
        RAISE NOTICE 'Created authenticated delete policy';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to create delete policy: %', SQLERRM;
    END;
END $$;

-- Ensure blogs table has correct image columns
DO $$
DECLARE
    column_exists BOOLEAN;
BEGIN
    RAISE NOTICE '=== ENSURING BLOG TABLE HAS IMAGE COLUMNS ===';
    
    -- Check and add featured_image column if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'featured_image'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN featured_image TEXT;
        RAISE NOTICE 'Added featured_image column to blogs table';
    ELSE
        RAISE NOTICE 'featured_image column already exists';
    END IF;
    
    -- Check and add featured_image_url column if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'featured_image_url'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN featured_image_url TEXT;
        RAISE NOTICE 'Added featured_image_url column to blogs table';
    ELSE
        RAISE NOTICE 'featured_image_url column already exists';
    END IF;
END $$;

-- Fix any existing blog posts that have featured_image but missing featured_image_url
DO $$
DECLARE
    blog_record RECORD;
    public_url TEXT;
    supabase_url TEXT := 'https://lwvwhvozngmabgipjmdd.supabase.co'; -- Replace with your actual Supabase URL
    updated_count INTEGER := 0;
BEGIN
    RAISE NOTICE '=== FIXING EXISTING BLOG IMAGE URLS ===';
    
    -- Update blogs that have featured_image but missing featured_image_url
    FOR blog_record IN 
        SELECT id, title, featured_image
        FROM blogs 
        WHERE featured_image IS NOT NULL 
        AND featured_image != ''
        AND (featured_image_url IS NULL OR featured_image_url = '')
    LOOP
        -- Generate public URL from featured_image path
        public_url := supabase_url || '/storage/v1/object/public/blog-images/' || blog_record.featured_image;
        
        UPDATE blogs 
        SET featured_image_url = public_url, updated_at = NOW()
        WHERE id = blog_record.id;
        
        updated_count := updated_count + 1;
        RAISE NOTICE 'Updated blog "%" with image URL: %', blog_record.title, public_url;
    END LOOP;
    
    IF updated_count > 0 THEN
        RAISE NOTICE 'Updated % blog posts with missing image URLs', updated_count;
    ELSE
        RAISE NOTICE 'No blog posts needed URL updates';
    END IF;
END $$;

-- Grant necessary permissions for public access
DO $$
BEGIN
    RAISE NOTICE '=== GRANTING PUBLIC ACCESS PERMISSIONS ===';
    
    BEGIN
        -- Grant SELECT permission to public role for storage.objects
        GRANT SELECT ON storage.objects TO public;
        RAISE NOTICE 'Granted SELECT on storage.objects to public';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to grant public SELECT: %', SQLERRM;
    END;
    
    BEGIN
        -- Grant USAGE on storage schema to public
        GRANT USAGE ON SCHEMA storage TO public;
        RAISE NOTICE 'Granted USAGE on storage schema to public';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Failed to grant schema usage: %', SQLERRM;
    END;
END $$;

-- Verify the fixes
DO $$
DECLARE
    bucket_public BOOLEAN;
    policy_count INTEGER;
    blog_with_images INTEGER;
    sample_blog RECORD;
BEGIN
    RAISE NOTICE '=== VERIFYING FIXES ===';
    
    -- Check bucket is public
    SELECT public INTO bucket_public FROM storage.buckets WHERE name = 'blog-images';
    RAISE NOTICE 'Blog-images bucket is public: %', COALESCE(bucket_public, false);
    
    -- Check RLS policies
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE schemaname = 'storage' AND tablename = 'objects'
    AND policyname LIKE '%blog%';
    RAISE NOTICE 'Blog-related RLS policies: %', policy_count;
    
    -- Check blogs with images
    SELECT COUNT(*) INTO blog_with_images 
    FROM blogs 
    WHERE featured_image_url IS NOT NULL AND featured_image_url != '';
    RAISE NOTICE 'Blog posts with image URLs: %', blog_with_images;
    
    -- Show sample blog with image
    SELECT id, title, featured_image_url INTO sample_blog
    FROM blogs 
    WHERE featured_image_url IS NOT NULL AND featured_image_url != ''
    LIMIT 1;
    
    IF FOUND THEN
        RAISE NOTICE 'Sample blog with image:';
        RAISE NOTICE '  Title: %', sample_blog.title;
        RAISE NOTICE '  Image URL: %', sample_blog.featured_image_url;
    END IF;
END $$;

-- Final instructions
DO $$
BEGIN
    RAISE NOTICE '=== SETUP COMPLETE ===';
    RAISE NOTICE 'Blog image display should now work. If issues persist:';
    RAISE NOTICE '1. Check that frontend uses featured_image_url field';
    RAISE NOTICE '2. Verify Supabase URL in the script matches your project';
    RAISE NOTICE '3. Test image URLs directly in browser';
    RAISE NOTICE '4. Check browser console for CORS or loading errors';
    RAISE NOTICE '5. Ensure blog posts are published (status = "published")';
END $$;
