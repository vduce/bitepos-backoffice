-- Fix blog-images bucket visibility issues without requiring table ownership
-- This script uses INSERT statements that work with standard permissions

-- First, let's try to create the bucket using a function approach
DO $$
DECLARE
    bucket_exists BOOLEAN := FALSE;
    bucket_record RECORD;
BEGIN
    RAISE NOTICE '=== FIXING BLOG-IMAGES BUCKET VISIBILITY ===';
    
    -- Check if bucket already exists
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE id = 'blog-images') INTO bucket_exists;
    
    IF bucket_exists THEN
        RAISE NOTICE 'Blog-images bucket already exists, checking configuration...';
        SELECT * INTO bucket_record FROM storage.buckets WHERE id = 'blog-images';
        RAISE NOTICE 'Current bucket: ID=%, Name=%, Public=%, Size Limit=%', 
            bucket_record.id, bucket_record.name, bucket_record.public, bucket_record.file_size_limit;
    ELSE
        RAISE NOTICE 'Blog-images bucket does not exist, attempting to create...';
        
        -- Try to create the bucket using INSERT
        BEGIN
            INSERT INTO storage.buckets (
                id,
                name,
                public,
                file_size_limit,
                allowed_mime_types,
                created_at,
                updated_at
            ) VALUES (
                'blog-images',
                'blog-images',
                true,
                5242880, -- 5MB
                ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']::text[],
                NOW(),
                NOW()
            );
            
            RAISE NOTICE 'SUCCESS: Blog-images bucket created successfully';
            
        EXCEPTION 
            WHEN insufficient_privilege THEN
                RAISE NOTICE 'PERMISSION ERROR: Cannot create bucket directly. Please use Supabase Dashboard.';
                RAISE NOTICE 'Go to Storage > Create Bucket > Name: blog-images, Public: true, File size limit: 5MB';
                RAISE NOTICE 'Allowed MIME types: image/jpeg, image/jpg, image/png, image/webp, image/gif';
            WHEN unique_violation THEN
                RAISE NOTICE 'Bucket already exists (unique violation caught)';
            WHEN OTHERS THEN
                RAISE NOTICE 'Error creating bucket: %', SQLERRM;
        END;
    END IF;
    
END $$;

-- Create or update RLS policies (these should work with standard permissions)
DO $$
BEGIN
    RAISE NOTICE '=== SETTING UP RLS POLICIES ===';
    
    -- Drop existing policies if they exist
    BEGIN
        DROP POLICY IF EXISTS "Public read access for blog images" ON storage.objects;
        DROP POLICY IF EXISTS "Authenticated users can upload blog images" ON storage.objects;
        DROP POLICY IF EXISTS "Users can update their restaurant blog images" ON storage.objects;
        DROP POLICY IF EXISTS "Users can delete their restaurant blog images" ON storage.objects;
        RAISE NOTICE 'Existing policies dropped';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Note: Some policies may not have existed: %', SQLERRM;
    END;
    
    -- Create new policies
    BEGIN
        -- Public read access
        CREATE POLICY "Public read access for blog images" ON storage.objects
        FOR SELECT USING (bucket_id = 'blog-images');
        
        -- Authenticated upload
        CREATE POLICY "Authenticated users can upload blog images" ON storage.objects
        FOR INSERT WITH CHECK (
            bucket_id = 'blog-images' 
            AND auth.role() = 'authenticated'
        );
        
        -- Authenticated update
        CREATE POLICY "Users can update their restaurant blog images" ON storage.objects
        FOR UPDATE USING (
            bucket_id = 'blog-images' 
            AND auth.role() = 'authenticated'
        );
        
        -- Authenticated delete
        CREATE POLICY "Users can delete their restaurant blog images" ON storage.objects
        FOR DELETE USING (
            bucket_id = 'blog-images' 
            AND auth.role() = 'authenticated'
        );
        
        RAISE NOTICE 'RLS policies created successfully';
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Error creating policies: %', SQLERRM;
    END;
    
END $$;

-- Grant permissions (these may fail but won't stop execution)
DO $$
BEGIN
    RAISE NOTICE '=== GRANTING PERMISSIONS ===';
    
    BEGIN
        GRANT USAGE ON SCHEMA storage TO authenticated, anon;
        RAISE NOTICE 'Schema usage granted';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Schema usage grant failed (may already exist): %', SQLERRM;
    END;
    
    BEGIN
        GRANT SELECT ON storage.buckets TO authenticated, anon;
        RAISE NOTICE 'Bucket select permissions granted';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Bucket select grant failed: %', SQLERRM;
    END;
    
    BEGIN
        GRANT ALL ON storage.objects TO authenticated;
        GRANT SELECT ON storage.objects TO anon;
        RAISE NOTICE 'Object permissions granted';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Object permissions grant failed: %', SQLERRM;
    END;
    
END $$;

-- Final verification
DO $$
DECLARE
    bucket_exists BOOLEAN;
    bucket_record RECORD;
    policy_count INTEGER;
BEGIN
    RAISE NOTICE '=== FINAL VERIFICATION ===';
    
    -- Check bucket existence
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE id = 'blog-images') INTO bucket_exists;
    
    IF bucket_exists THEN
        SELECT * INTO bucket_record FROM storage.buckets WHERE id = 'blog-images';
        RAISE NOTICE 'SUCCESS: Blog-images bucket is configured';
        RAISE NOTICE 'Bucket details: ID=%, Name=%, Public=%, Size Limit=%', 
            bucket_record.id, bucket_record.name, bucket_record.public, bucket_record.file_size_limit;
    ELSE
        RAISE NOTICE 'WARNING: Blog-images bucket not found after setup attempt';
        RAISE NOTICE 'MANUAL ACTION REQUIRED:';
        RAISE NOTICE '1. Go to Supabase Dashboard > Storage';
        RAISE NOTICE '2. Click "Create Bucket"';
        RAISE NOTICE '3. Name: blog-images';
        RAISE NOTICE '4. Public: true';
        RAISE NOTICE '5. File size limit: 5MB';
        RAISE NOTICE '6. Allowed MIME types: image/jpeg, image/jpg, image/png, image/webp, image/gif';
    END IF;
    
    -- Check policies
    SELECT COUNT(*) INTO policy_count
    FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname LIKE '%blog%';
    
    RAISE NOTICE 'Found % blog-related RLS policies', policy_count;
    
    IF policy_count >= 4 THEN
        RAISE NOTICE 'SUCCESS: All required RLS policies are in place';
    ELSE
        RAISE NOTICE 'WARNING: Some RLS policies may be missing';
    END IF;
    
END $$;
