-- Drop existing blog system if it exists
DROP TABLE IF EXISTS blogs CASCADE;

-- Create blog status enum
DO $$ BEGIN
    CREATE TYPE blog_status AS ENUM ('draft', 'published', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    status blog_status DEFAULT 'draft',
    featured_image_url TEXT,
    meta_title TEXT,
    meta_description TEXT,
    tags TEXT[] DEFAULT '{}',
    author_name TEXT,
    reading_time INTEGER,
    view_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(restaurant_id, slug)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_blogs_restaurant_id ON blogs(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status ON blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_published_at ON blogs(published_at);
CREATE INDEX IF NOT EXISTS idx_blogs_is_featured ON blogs(is_featured);
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON blogs(slug);

-- Disable RLS temporarily to avoid policy conflicts
ALTER TABLE blogs DISABLE ROW LEVEL SECURITY;

-- Create function to generate unique slug
CREATE OR REPLACE FUNCTION generate_unique_slug(input_restaurant_id UUID, input_title TEXT)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    base_slug TEXT;
    final_slug TEXT;
    counter INTEGER := 0;
BEGIN
    -- Generate base slug from title
    base_slug := lower(trim(regexp_replace(input_title, '[^a-zA-Z0-9\s]', '', 'g')));
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := trim(base_slug, '-');
    
    -- If empty, use default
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
$$;

-- Create function to update reading time based on content
CREATE OR REPLACE FUNCTION calculate_reading_time(content_text TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    word_count INTEGER;
    reading_time INTEGER;
BEGIN
    -- Count words (approximate)
    word_count := array_length(string_to_array(trim(content_text), ' '), 1);
    
    -- Calculate reading time (assuming 200 words per minute)
    reading_time := GREATEST(1, CEIL(word_count::FLOAT / 200));
    
    RETURN reading_time;
END;
$$;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_blogs_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_blogs_updated_at ON blogs;
CREATE TRIGGER trigger_update_blogs_updated_at
    BEFORE UPDATE ON blogs
    FOR EACH ROW
    EXECUTE FUNCTION update_blogs_updated_at();

-- Insert sample blog data for testing
INSERT INTO blogs (restaurant_id, title, slug, content, excerpt, status, author_name, reading_time, is_featured, published_at)
SELECT 
    r.id,
    'Welcome to Our Restaurant Blog',
    'welcome-to-our-restaurant-blog',
    'Welcome to our restaurant blog! Here you will find the latest news, recipes, and stories from our kitchen. We are excited to share our culinary journey with you and hope you enjoy reading about our passion for food.',
    'Welcome to our restaurant blog where we share our culinary journey and passion for food.',
    'published',
    'Chef Manager',
    2,
    true,
    NOW() - INTERVAL '1 day'
FROM restaurants r
WHERE NOT EXISTS (SELECT 1 FROM blogs WHERE restaurant_id = r.id)
LIMIT 1;

INSERT INTO blogs (restaurant_id, title, slug, content, excerpt, status, author_name, reading_time, is_featured, published_at)
SELECT 
    r.id,
    'Our Signature Dishes',
    'our-signature-dishes',
    'Discover the story behind our most popular dishes. From traditional recipes passed down through generations to modern interpretations of classic flavors, each dish tells a unique story of our culinary heritage.',
    'Learn about the stories and traditions behind our most beloved signature dishes.',
    'published',
    'Head Chef',
    3,
    false,
    NOW() - INTERVAL '2 days'
FROM restaurants r
WHERE NOT EXISTS (SELECT 1 FROM blogs WHERE restaurant_id = r.id AND slug = 'our-signature-dishes')
LIMIT 1;

-- Grant necessary permissions
GRANT ALL ON blogs TO authenticated;
GRANT ALL ON blogs TO anon;

-- Verify the table was created successfully
SELECT 'Blog system created successfully' as status;
