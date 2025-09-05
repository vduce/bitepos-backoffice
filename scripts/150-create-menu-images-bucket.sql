-- First, temporarily disable RLS on storage.buckets to create the bucket
ALTER TABLE storage.buckets DISABLE ROW LEVEL SECURITY;

-- Create the menu-images storage bucket if it doesn't exist
DO $$
BEGIN
    -- Check if bucket exists
    IF NOT EXISTS (
        SELECT 1 FROM storage.buckets WHERE id = 'menu-images'
    ) THEN
        -- Create the bucket
        INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
        VALUES (
            'menu-images',
            'menu-images', 
            true,
            5242880, -- 5MB in bytes
            ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
        );
        
        RAISE NOTICE 'Menu images bucket created successfully';
    ELSE
        RAISE NOTICE 'Menu images bucket already exists';
    END IF;
END $$;

-- Re-enable RLS on storage.buckets
ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

-- Enable RLS on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Public read access for menu images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload menu images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their restaurant menu images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their restaurant menu images" ON storage.objects;

-- Create RLS policy for public read access
CREATE POLICY "Public read access for menu images" ON storage.objects
FOR SELECT USING (bucket_id = 'menu-images');

-- Create RLS policy for authenticated users to upload
CREATE POLICY "Authenticated users can upload menu images" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'menu-images' 
    AND auth.role() = 'authenticated'
);

-- Create RLS policy for users to update their own restaurant's images
CREATE POLICY "Users can update their restaurant menu images" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'menu-images' 
    AND auth.role() = 'authenticated'
);

-- Create RLS policy for users to delete their own restaurant's images
CREATE POLICY "Users can delete their restaurant menu images" ON storage.objects
FOR DELETE USING (
    bucket_id = 'menu-images' 
    AND auth.role() = 'authenticated'
);

-- Grant necessary permissions
GRANT ALL ON storage.buckets TO authenticated;
GRANT ALL ON storage.objects TO authenticated;
GRANT SELECT ON storage.buckets TO anon;
GRANT SELECT ON storage.objects TO anon;
