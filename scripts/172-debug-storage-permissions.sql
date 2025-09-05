-- Debug storage permissions and bucket visibility
DO $$
DECLARE
    bucket_count INTEGER;
    policy_count INTEGER;
    current_user_id UUID;
BEGIN
    RAISE NOTICE '=== STORAGE PERMISSIONS DIAGNOSTICS ===';
    
    -- Get current user info
    SELECT auth.uid() INTO current_user_id;
    RAISE NOTICE 'Current user ID: %', COALESCE(current_user_id::text, 'NULL (not authenticated)');
    
    -- Check if storage schema exists and is accessible
    BEGIN
        PERFORM 1 FROM information_schema.schemata WHERE schema_name = 'storage';
        RAISE NOTICE 'Storage schema: EXISTS and ACCESSIBLE';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Storage schema: NOT ACCESSIBLE - %', SQLERRM;
    END;
    
    -- Check storage.buckets table access
    BEGIN
        SELECT COUNT(*) INTO bucket_count FROM storage.buckets;
        RAISE NOTICE 'Storage buckets table: ACCESSIBLE (% buckets found)', bucket_count;
        
        -- List all buckets
        FOR bucket_record IN 
            SELECT id, name, public, created_at 
            FROM storage.buckets 
            ORDER BY created_at DESC
        LOOP
            RAISE NOTICE 'Bucket: % (id: %, public: %, created: %)', 
                bucket_record.name, bucket_record.id, bucket_record.public, bucket_record.created_at;
        END LOOP;
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Storage buckets table: NOT ACCESSIBLE - %', SQLERRM;
    END;
    
    -- Check for blog-images bucket specifically
    BEGIN
        PERFORM 1 FROM storage.buckets WHERE name = 'blog-images';
        IF FOUND THEN
            RAISE NOTICE 'blog-images bucket: EXISTS';
        ELSE
            RAISE NOTICE 'blog-images bucket: NOT FOUND';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'blog-images bucket check: ERROR - %', SQLERRM;
    END;
    
    -- Check RLS policies on storage.objects
    BEGIN
        SELECT COUNT(*) INTO policy_count 
        FROM pg_policies 
        WHERE schemaname = 'storage' AND tablename = 'objects';
        RAISE NOTICE 'RLS policies on storage.objects: % policies found', policy_count;
        
        -- List policies
        FOR policy_record IN 
            SELECT policyname, cmd, qual, with_check 
            FROM pg_policies 
            WHERE schemaname = 'storage' AND tablename = 'objects'
        LOOP
            RAISE NOTICE 'Policy: % (command: %)', policy_record.policyname, policy_record.cmd;
        END LOOP;
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'RLS policies check: ERROR - %', SQLERRM;
    END;
    
    -- Check RLS policies on storage.buckets
    BEGIN
        SELECT COUNT(*) INTO policy_count 
        FROM pg_policies 
        WHERE schemaname = 'storage' AND tablename = 'buckets';
        RAISE NOTICE 'RLS policies on storage.buckets: % policies found', policy_count;
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Bucket policies check: ERROR - %', SQLERRM;
    END;
    
    -- Test bucket creation capability
    BEGIN
        -- This will fail if user doesn't have permissions, but that's expected
        INSERT INTO storage.buckets (id, name, public, created_at, updated_at)
        VALUES ('test-permissions-bucket', 'test-permissions-bucket', true, NOW(), NOW());
        
        -- If we get here, delete the test bucket
        DELETE FROM storage.buckets WHERE name = 'test-permissions-bucket';
        RAISE NOTICE 'Bucket creation: USER HAS PERMISSIONS';
        
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Bucket creation: NO PERMISSIONS - %', SQLERRM;
    END;
    
    RAISE NOTICE '=== END DIAGNOSTICS ===';
END $$;
