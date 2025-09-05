-- Create storage buckets for restaurant images if they don't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('restaurant-logos', 'restaurant-logos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]),
  ('restaurant-covers', 'restaurant-covers', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[])
ON CONFLICT (id) DO NOTHING;

-- Set up RLS policies for the buckets
CREATE POLICY "Allow authenticated users to upload restaurant logos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'restaurant-logos' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow public access to restaurant logos" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-logos');

CREATE POLICY "Allow authenticated users to delete their restaurant logos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'restaurant-logos' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow authenticated users to upload restaurant covers" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'restaurant-covers' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow public access to restaurant covers" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-covers');

CREATE POLICY "Allow authenticated users to delete their restaurant covers" ON storage.objects
FOR DELETE USING (
  bucket_id = 'restaurant-covers' 
  AND auth.role() = 'authenticated'
);
