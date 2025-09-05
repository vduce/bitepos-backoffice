-- Temporarily disable RLS for bucket creation
ALTER TABLE storage.buckets DISABLE ROW LEVEL SECURITY;

-- Create storage bucket for restaurant logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('restaurant-logos', 'restaurant-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for restaurant assets (including blog images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('restaurant-assets', 'restaurant-assets', true, 5242880, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']::text[])
ON CONFLICT (id) DO NOTHING;

-- Re-enable RLS for buckets
ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for restaurant logos bucket
CREATE POLICY "Restaurant logos are publicly accessible" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-logos');

CREATE POLICY "Authenticated users can upload restaurant logos" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'restaurant-logos' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own restaurant logos" ON storage.objects
FOR UPDATE USING (bucket_id = 'restaurant-logos' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own restaurant logos" ON storage.objects
FOR DELETE USING (bucket_id = 'restaurant-logos' AND auth.role() = 'authenticated');

-- Create RLS policies for restaurant assets bucket
CREATE POLICY "Restaurant assets are publicly accessible" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-assets');

CREATE POLICY "Authenticated users can upload restaurant assets" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'restaurant-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own restaurant assets" ON storage.objects
FOR UPDATE USING (bucket_id = 'restaurant-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own restaurant assets" ON storage.objects
FOR DELETE USING (bucket_id = 'restaurant-assets' AND auth.role() = 'authenticated');
