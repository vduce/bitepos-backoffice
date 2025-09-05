-- Create blogs table for restaurant blog management
CREATE TABLE IF NOT EXISTS blogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    featured_image_url TEXT,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    meta_title VARCHAR(255),
    meta_description TEXT,
    tags TEXT[], -- Array of tags
    author_id UUID REFERENCES users(id),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(restaurant_id, slug)
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_blogs_restaurant_id ON blogs(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status ON blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_published_at ON blogs(published_at);
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON blogs(slug);

-- Enable RLS
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view blogs for their restaurant" ON blogs
    FOR SELECT USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert blogs for their restaurant" ON blogs
    FOR INSERT WITH CHECK (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update blogs for their restaurant" ON blogs
    FOR UPDATE USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete blogs for their restaurant" ON blogs
    FOR DELETE USING (
        restaurant_id IN (
            SELECT id FROM restaurants WHERE user_id = auth.uid()
        )
    );

-- Public policy for published blogs (for restaurant websites)
CREATE POLICY "Public can view published blogs" ON blogs
    FOR SELECT USING (status = 'published');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_blogs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER update_blogs_updated_at_trigger
    BEFORE UPDATE ON blogs
    FOR EACH ROW
    EXECUTE FUNCTION update_blogs_updated_at();
