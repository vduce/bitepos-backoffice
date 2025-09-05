-- Drop existing blog table and functions if they exist
DROP TABLE IF EXISTS blogs CASCADE;
DROP FUNCTION IF EXISTS generate_blog_slug(TEXT, UUID);
DROP FUNCTION IF EXISTS calculate_reading_time(TEXT);
DROP FUNCTION IF EXISTS update_blog_updated_at();

-- Create blogs table with all required fields matching the form
CREATE TABLE blogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    featured_image_url TEXT,
    meta_title VARCHAR(255),
    meta_description TEXT,
    tags TEXT[] DEFAULT '{}',
    author_name VARCHAR(255),
    reading_time INTEGER,
    view_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create unique constraint on slug per restaurant
CREATE UNIQUE INDEX blogs_restaurant_slug_idx ON blogs(restaurant_id, slug);

-- Create indexes for better performance
CREATE INDEX blogs_restaurant_id_idx ON blogs(restaurant_id);
CREATE INDEX blogs_status_idx ON blogs(status);
CREATE INDEX blogs_published_at_idx ON blogs(published_at);
CREATE INDEX blogs_is_featured_idx ON blogs(is_featured);

-- Enable RLS
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - First check what column exists in restaurants table
DO $$
DECLARE
    user_column_name TEXT;
BEGIN
    -- Check if user_id column exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'user_id'
    ) THEN
        user_column_name := 'user_id';
    -- Check if owner_id column exists
    ELSIF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurants' AND column_name = 'owner_id'
    ) THEN
        user_column_name := 'owner_id';
    ELSE
        RAISE EXCEPTION 'Neither user_id nor owner_id column found in restaurants table';
    END IF;

    -- Create RLS policies using the correct column name
    EXECUTE format('
        CREATE POLICY "Users can view their restaurant blogs" ON blogs
            FOR SELECT USING (
                restaurant_id IN (
                    SELECT id FROM restaurants WHERE %I = auth.uid()
                )
            )', user_column_name);

    EXECUTE format('
        CREATE POLICY "Users can insert blogs for their restaurant" ON blogs
            FOR INSERT WITH CHECK (
                restaurant_id IN (
                    SELECT id FROM restaurants WHERE %I = auth.uid()
                )
            )', user_column_name);

    EXECUTE format('
        CREATE POLICY "Users can update their restaurant blogs" ON blogs
            FOR UPDATE USING (
                restaurant_id IN (
                    SELECT id FROM restaurants WHERE %I = auth.uid()
                )
            )', user_column_name);

    EXECUTE format('
        CREATE POLICY "Users can delete their restaurant blogs" ON blogs
            FOR DELETE USING (
                restaurant_id IN (
                    SELECT id FROM restaurants WHERE %I = auth.uid()
                )
            )', user_column_name);
END $$;

-- Create storage bucket for blog images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('blog-images', 'blog-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies
DROP POLICY IF EXISTS "Users can upload blog images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view blog images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their blog images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their blog images" ON storage.objects;

CREATE POLICY "Users can upload blog images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'blog-images' AND
        auth.role() = 'authenticated'
    );

CREATE POLICY "Anyone can view blog images" ON storage.objects
    FOR SELECT USING (bucket_id = 'blog-images');

CREATE POLICY "Users can update their blog images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'blog-images' AND
        auth.role() = 'authenticated'
    );

CREATE POLICY "Users can delete their blog images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'blog-images' AND
        auth.role() = 'authenticated'
    );

-- Function to auto-generate slug from title
CREATE OR REPLACE FUNCTION generate_blog_slug(input_title TEXT, input_restaurant_id UUID)
RETURNS TEXT AS $$
DECLARE
    base_slug TEXT;
    final_slug TEXT;
    counter INTEGER := 0;
BEGIN
    -- Generate base slug from title
    base_slug := lower(regexp_replace(input_title, '[^a-zA-Z0-9\s]', '', 'g'));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := trim(both '-' from base_slug);
    
    -- Ensure slug is not empty
    IF base_slug = '' THEN
        base_slug := 'blog-post';
    END IF;
    
    final_slug := base_slug;
    
    -- Check if slug exists and increment counter if needed
    WHILE EXISTS (SELECT 1 FROM blogs WHERE slug = final_slug AND restaurant_id = input_restaurant_id) LOOP
        counter := counter + 1;
        final_slug := base_slug || '-' || counter;
    END LOOP;
    
    RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate reading time
CREATE OR REPLACE FUNCTION calculate_reading_time(content TEXT)
RETURNS INTEGER AS $$
DECLARE
    word_count INTEGER;
    reading_time INTEGER;
BEGIN
    -- Count words (approximate)
    word_count := array_length(string_to_array(content, ' '), 1);
    
    -- Handle null case
    IF word_count IS NULL THEN
        word_count := 0;
    END IF;
    
    -- Calculate reading time (assuming 200 words per minute)
    reading_time := GREATEST(1, ROUND(word_count / 200.0));
    
    RETURN reading_time;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update timestamps
CREATE OR REPLACE FUNCTION update_blog_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blogs_updated_at
    BEFORE UPDATE ON blogs
    FOR EACH ROW
    EXECUTE FUNCTION update_blog_updated_at();
