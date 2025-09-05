-- Ensure gallery-images bucket exists and has proper policies
DO $$
BEGIN
  -- Create gallery-images bucket if it doesn't exist
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES (
    'gallery-images',
    'gallery-images',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
  ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];
END $$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated uploads to gallery-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public access to gallery-images" ON storage.objects;

-- Create RLS policies for gallery-images bucket
CREATE POLICY "Allow authenticated uploads to gallery-images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'gallery-images');

CREATE POLICY "Allow public access to gallery-images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'gallery-images');

-- Allow authenticated users to update their own files
CREATE POLICY "Allow authenticated updates to gallery-images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'gallery-images');

-- Allow authenticated users to delete their own files
CREATE POLICY "Allow authenticated deletes to gallery-images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'gallery-images');

-- Verify the bucket was created
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'gallery-images';
