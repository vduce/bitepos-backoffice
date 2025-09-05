-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  featured_image_url TEXT,
  meta_title TEXT,
  meta_description TEXT,
  tags JSONB DEFAULT '[]'::jsonb,
  author_name TEXT,
  reading_time INTEGER,
  view_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create unique constraint for slug per restaurant
CREATE UNIQUE INDEX IF NOT EXISTS blogs_restaurant_slug_idx ON blogs(restaurant_id, slug);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS blogs_restaurant_id_idx ON blogs(restaurant_id);
CREATE INDEX IF NOT EXISTS blogs_status_idx ON blogs(status);
CREATE INDEX IF NOT EXISTS blogs_published_at_idx ON blogs(published_at);
CREATE INDEX IF NOT EXISTS blogs_is_featured_idx ON blogs(is_featured);

-- Enable RLS
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - check which column exists in restaurants table
DO $$
DECLARE
    owner_column TEXT;
BEGIN
    -- Check if user_id or owner_id exists in restaurants table
    SELECT CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'user_id') THEN 'user_id'
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'restaurants' AND column_name = 'owner_id') THEN 'owner_id'
        ELSE NULL
    END INTO owner_column;
    
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can view blogs for their restaurants" ON blogs;
    DROP POLICY IF EXISTS "Users can insert blogs for their restaurants" ON blogs;
    DROP POLICY IF EXISTS "Users can update blogs for their restaurants" ON blogs;
    DROP POLICY IF EXISTS "Users can delete blogs for their restaurants" ON blogs;
    
    -- Create policies based on the column that exists
    IF owner_column = 'user_id' THEN
        EXECUTE 'CREATE POLICY "Users can view blogs for their restaurants" ON blogs FOR SELECT USING (restaurant_id IN (SELECT id FROM restaurants WHERE user_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can insert blogs for their restaurants" ON blogs FOR INSERT WITH CHECK (restaurant_id IN (SELECT id FROM restaurants WHERE user_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can update blogs for their restaurants" ON blogs FOR UPDATE USING (restaurant_id IN (SELECT id FROM restaurants WHERE user_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can delete blogs for their restaurants" ON blogs FOR DELETE USING (restaurant_id IN (SELECT id FROM restaurants WHERE user_id = auth.uid()))';
    ELSIF owner_column = 'owner_id' THEN
        EXECUTE 'CREATE POLICY "Users can view blogs for their restaurants" ON blogs FOR SELECT USING (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can insert blogs for their restaurants" ON blogs FOR INSERT WITH CHECK (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can update blogs for their restaurants" ON blogs FOR UPDATE USING (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()))';
        EXECUTE 'CREATE POLICY "Users can delete blogs for their restaurants" ON blogs FOR DELETE USING (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()))';
    END IF;
END $$;

-- Create function to generate unique slug
CREATE OR REPLACE FUNCTION generate_blog_slug(input_title TEXT, input_restaurant_id UUID)
RETURNS TEXT AS $$
DECLARE
    base_slug TEXT;
    final_slug TEXT;
    counter INTEGER := 0;
BEGIN
    -- Create base slug from title
    base_slug := lower(regexp_replace(input_title, '[^a-zA-Z0-9\s]', '', 'g'));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := trim(both '-' from base_slug);
    
    -- Ensure slug is not empty
    IF base_slug = '' THEN
        base_slug := 'blog-post';
    END IF;
    
    final_slug := base_slug;
    
    -- Check for uniqueness and add counter if needed
    WHILE EXISTS (SELECT 1 FROM blogs WHERE restaurant_id = input_restaurant_id AND slug = final_slug) LOOP
        counter := counter + 1;
        final_slug := base_slug || '-' || counter;
    END LOOP;
    
    RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Create function to calculate reading time
CREATE OR REPLACE FUNCTION calculate_reading_time(content TEXT)
RETURNS INTEGER AS $$
DECLARE
    word_count INTEGER;
    reading_time INTEGER;
BEGIN
    -- Count words (approximate)
    word_count := array_length(string_to_array(content, ' '), 1);
    
    -- Calculate reading time (assuming 200 words per minute)
    reading_time := GREATEST(1, CEIL(word_count::FLOAT / 200));
    
    RETURN reading_time;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blogs_updated_at
    BEFORE UPDATE ON blogs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for blog images if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('restaurant-assets', 'restaurant-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for blog images
CREATE POLICY "Users can upload blog images" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'restaurant-assets' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = 'blog-images'
);

CREATE POLICY "Users can view blog images" ON storage.objects
FOR SELECT USING (
    bucket_id = 'restaurant-assets'
    AND (storage.foldername(name))[1] = 'blog-images'
);

CREATE POLICY "Users can delete their blog images" ON storage.objects
FOR DELETE USING (
    bucket_id = 'restaurant-assets'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = 'blog-images'
);
