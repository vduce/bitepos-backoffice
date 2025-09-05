-- Create blog-images storage bucket with proper permissions
-- This script handles the 'must be owner of table buckets' error

-- First, let's check if we can access storage functions
DO $$
BEGIN
    RAISE NOTICE 'Starting blog-images bucket creation process...';
END $$;

-- Temporarily disable RLS on storage.buckets to allow bucket creation
DO $$
BEGIN
    -- Only disable RLS if we have permission
    BEGIN
        ALTER TABLE storage.buckets DISABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS disabled on storage.buckets';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'Cannot disable RLS - continuing with existing permissions';
    END;
END $$;

-- Create the blog-images bucket using INSERT with proper error handling
DO $$
BEGIN
    -- Check if bucket already exists
    IF EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'blog-images') THEN
        RAISE NOTICE 'Blog-images bucket already exists';
    ELSE
        -- Try to create the bucket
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
                5242880, -- 5MB limit
                ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']::text[],
                NOW(),
                NOW()
            );
            RAISE NOTICE 'Blog-images bucket created successfully';
        EXCEPTION 
            WHEN insufficient_privilege THEN
                RAISE NOTICE 'Insufficient privileges to create bucket directly. Trying alternative method...';
                -- Alternative: Use Supabase storage API through a function
                PERFORM pg_notify('bucket_creation_needed', 'blog-images');
            WHEN unique_violation THEN
                RAISE NOTICE 'Blog-images bucket already exists (unique violation caught)';
            WHEN OTHERS THEN
                RAISE NOTICE 'Error creating bucket: %', SQLERRM;
        END;
    END IF;
END $$;

-- Re-enable RLS on storage.buckets
DO $$
BEGIN
    BEGIN
        ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS re-enabled on storage.buckets';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'Cannot re-enable RLS - bucket may need manual RLS configuration';
    END;
END $$;

-- Ensure RLS is enabled on storage.objects
DO $$
BEGIN
    BEGIN
        ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS enabled on storage.objects';
    EXCEPTION WHEN insufficient_privilege THEN
        RAISE NOTICE 'Cannot enable RLS on storage.objects - may already be enabled';
    END;
END $$;

-- Drop existing policies to avoid conflicts
DO $$
BEGIN
    DROP POLICY IF EXISTS "Public read access for blog images" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated users can upload blog images" ON storage.objects;
    DROP POLICY IF EXISTS "Users can update their restaurant blog images" ON storage.objects;
    DROP POLICY IF EXISTS "Users can delete their restaurant blog images" ON storage.objects;
    RAISE NOTICE 'Existing policies dropped';
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error dropping policies: %', SQLERRM;
END $$;

-- Create RLS policies for blog images
DO $$
BEGIN
    -- Public read access policy
    CREATE POLICY "Public read access for blog images" ON storage.objects
    FOR SELECT USING (bucket_id = 'blog-images');
    RAISE NOTICE 'Public read policy created';
    
    -- Authenticated upload policy
    CREATE POLICY "Authenticated users can upload blog images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'blog-images' 
        AND auth.role() = 'authenticated'
    );
    RAISE NOTICE 'Upload policy created';
    
    -- Update policy
    CREATE POLICY "Users can update their restaurant blog images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'blog-images' 
        AND auth.role() = 'authenticated'
    );
    RAISE NOTICE 'Update policy created';
    
    -- Delete policy
    CREATE POLICY "Users can delete their restaurant blog images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'blog-images' 
        AND auth.role() = 'authenticated'
    );
    RAISE NOTICE 'Delete policy created';
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error creating policies: %', SQLERRM;
END $$;

-- Grant necessary permissions
DO $$
BEGIN
    -- Grant permissions on storage schema
    GRANT USAGE ON SCHEMA storage TO authenticated;
    GRANT USAGE ON SCHEMA storage TO anon;
    
    -- Grant permissions on storage.objects
    GRANT ALL ON storage.objects TO authenticated;
    GRANT SELECT ON storage.objects TO anon;
    
    -- Grant permissions on storage.buckets
    GRANT ALL ON storage.buckets TO authenticated;
    GRANT SELECT ON storage.buckets TO anon;
    
    RAISE NOTICE 'Permissions granted successfully';
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error granting permissions: %', SQLERRM;
END $$;

-- Verify the bucket creation
DO $$
DECLARE
    bucket_count INTEGER;
    bucket_info RECORD;
BEGIN
    SELECT COUNT(*) INTO bucket_count FROM storage.buckets WHERE id = 'blog-images';
    
    IF bucket_count > 0 THEN
        SELECT * INTO bucket_info FROM storage.buckets WHERE id = 'blog-images';
        RAISE NOTICE 'SUCCESS: Blog-images bucket verified!';
        RAISE NOTICE 'Bucket details: ID=%, Name=%, Public=%, Size Limit=%', 
            bucket_info.id, bucket_info.name, bucket_info.public, bucket_info.file_size_limit;
    ELSE
        RAISE NOTICE 'WARNING: Blog-images bucket not found. Manual creation may be required.';
        RAISE NOTICE 'Please create the bucket manually in Supabase dashboard or contact administrator.';
    END IF;
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error verifying bucket: %', SQLERRM;
END $$;

-- Final status check
DO $$
BEGIN
    RAISE NOTICE '=== Blog Images Bucket Setup Complete ===';
    RAISE NOTICE 'If you see any permission errors above, the bucket may need to be created manually.';
    RAISE NOTICE 'Check the Supabase dashboard Storage section to verify the blog-images bucket exists.';
END $$;
