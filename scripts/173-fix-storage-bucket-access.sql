-- Fix storage bucket access and permissions
DO $$
DECLARE
    bucket_exists BOOLEAN := FALSE;
BEGIN
    RAISE NOTICE '=== FIXING STORAGE BUCKET ACCESS ===';
    
    -- Check if blog-images bucket exists
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'blog-images') INTO bucket_exists;
    
    IF bucket_exists THEN
        RAISE NOTICE 'blog-images bucket already exists';
    ELSE
        RAISE NOTICE 'Creating blog-images bucket...';
        
        -- Try to create the bucket
        BEGIN
            INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, created_at, updated_at)
            VALUES (
                'blog-images',
                'blog-images', 
                true, 
                5242880, -- 5MB
                ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
                NOW(),
                NOW()
            );
            RAISE NOTICE 'blog-images bucket created successfully';
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Failed to create bucket: %', SQLERRM;
            RAISE NOTICE 'You may need to create the bucket manually in Supabase Dashboard';
        END;
    END IF;
    
    -- Grant permissions on storage schema
    BEGIN
        GRANT USAGE ON SCHEMA storage TO authenticated;
        GRANT ALL ON storage.objects TO authenticated;
        GRANT ALL ON storage.buckets TO authenticated;
        RAISE NOTICE 'Storage permissions granted to authenticated users';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Permission grant failed: %', SQLERRM;
    END;
    
    -- Drop existing policies to avoid conflicts
    DROP POLICY IF EXISTS "blog_images_bucket_read" ON storage.buckets;
    DROP POLICY IF EXISTS "blog_images_objects_read" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_insert" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_update" ON storage.objects;
    DROP POLICY IF EXISTS "blog_images_objects_delete" ON storage.objects;
    
    -- Create RLS policies for bucket access
    BEGIN
        -- Allow authenticated users to read buckets
        CREATE POLICY "blog_images_bucket_read" ON storage.buckets
            FOR SELECT TO authenticated
            USING (name = 'blog-images');
        RAISE NOTICE 'Bucket read policy created';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Bucket read policy failed: %', SQLERRM;
    END;
    
    -- Create RLS policies for object operations
    BEGIN
        -- Allow public read access to blog images
        CREATE POLICY "blog_images_objects_read" ON storage.objects
            FOR SELECT TO public
            USING (bucket_id = 'blog-images');
        RAISE NOTICE 'Object read policy created';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Object read policy failed: %', SQLERRM;
    END;
    
    BEGIN
        -- Allow authenticated users to upload blog images
        CREATE POLICY "blog_images_objects_insert" ON storage.objects
            FOR INSERT TO authenticated
            WITH CHECK (bucket_id = 'blog-images');
        RAISE NOTICE 'Object insert policy created';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Object insert policy failed: %', SQLERRM;
    END;
    
    BEGIN
        -- Allow users to update their own blog images
        CREATE POLICY "blog_images_objects_update" ON storage.objects
            FOR UPDATE TO authenticated
            USING (bucket_id = 'blog-images' AND auth.uid()::text = (storage.foldername(name))[1]);
        RAISE NOTICE 'Object update policy created';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Object update policy failed: %', SQLERRM;
    END;
    
    BEGIN
        -- Allow users to delete their own blog images
        CREATE POLICY "blog_images_objects_delete" ON storage.objects
            FOR DELETE TO authenticated
            USING (bucket_id = 'blog-images' AND auth.uid()::text = (storage.foldername(name))[1]);
        RAISE NOTICE 'Object delete policy created';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Object delete policy failed: %', SQLERRM;
    END;
    
    -- Verify the setup
    RAISE NOTICE '=== VERIFICATION ===';
    
    -- Check if bucket exists now
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'blog-images') INTO bucket_exists;
    IF bucket_exists THEN
        RAISE NOTICE 'blog-images bucket: ✓ EXISTS';
        
        -- Show bucket details
        FOR bucket_record IN 
            SELECT id, name, public, file_size_limit, allowed_mime_types, created_at
            FROM storage.buckets 
            WHERE name = 'blog-images'
        LOOP
            RAISE NOTICE 'Bucket details: id=%, public=%, size_limit=%, mime_types=%', 
                bucket_record.id, bucket_record.public, bucket_record.file_size_limit, bucket_record.allowed_mime_types;
        END LOOP;
    ELSE
        RAISE NOTICE 'blog-images bucket: ✗ STILL MISSING';
        RAISE NOTICE 'Manual setup required:';
        RAISE NOTICE '1. Go to Supabase Dashboard > Storage';
        RAISE NOTICE '2. Click "Create Bucket"';
        RAISE NOTICE '3. Name: blog-images';
        RAISE NOTICE '4. Public: true';
        RAISE NOTICE '5. File size limit: 5MB';
        RAISE NOTICE '6. Allowed MIME types: image/jpeg, image/jpg, image/png, image/webp, image/gif';
    END IF;
    
    RAISE NOTICE '=== SETUP COMPLETE ===';
END $$;
