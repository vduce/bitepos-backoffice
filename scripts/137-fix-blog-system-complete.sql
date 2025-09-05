-- First, let's check if the blogs table exists and create/update it
DO $$
BEGIN
    -- Drop the table if it exists to recreate with correct structure
    DROP TABLE IF EXISTS blogs CASCADE;
    
    -- Create the blogs table with all required columns
    CREATE TABLE blogs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        restaurant_id UUID NOT NULL,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT,
        status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
        featured_image_url TEXT,
        meta_title VARCHAR(255),
        meta_description TEXT,
        tags TEXT[] DEFAULT '{}',
        author_name VARCHAR(100),
        reading_time INTEGER DEFAULT 1,
        view_count INTEGER DEFAULT 0,
        is_featured BOOLEAN DEFAULT FALSE,
        published_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(restaurant_id, slug)
    );

    -- Add foreign key constraint
    ALTER TABLE blogs ADD CONSTRAINT fk_blogs_restaurant 
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

    -- Create indexes for better performance
    CREATE INDEX idx_blogs_restaurant_id ON blogs(restaurant_id);
    CREATE INDEX idx_blogs_status ON blogs(status);
    CREATE INDEX idx_blogs_published_at ON blogs(published_at);
    CREATE INDEX idx_blogs_slug ON blogs(restaurant_id, slug);

    -- Enable RLS
    ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

    -- Create RLS policies
    CREATE POLICY "Users can view their restaurant's blogs" ON blogs
        FOR SELECT USING (
            restaurant_id IN (
                SELECT r.id FROM restaurants r 
                WHERE r.id = blogs.restaurant_id
            )
        );

    CREATE POLICY "Users can insert blogs for their restaurant" ON blogs
        FOR INSERT WITH CHECK (
            restaurant_id IN (
                SELECT r.id FROM restaurants r 
                WHERE r.id = blogs.restaurant_id
            )
        );

    CREATE POLICY "Users can update their restaurant's blogs" ON blogs
        FOR UPDATE USING (
            restaurant_id IN (
                SELECT r.id FROM restaurants r 
                WHERE r.id = blogs.restaurant_id
            )
        );

    CREATE POLICY "Users can delete their restaurant's blogs" ON blogs
        FOR DELETE USING (
            restaurant_id IN (
                SELECT r.id FROM restaurants r 
                WHERE r.id = blogs.restaurant_id
            )
        );

    -- Create helper functions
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
        
        -- Limit length
        base_slug := substring(base_slug from 1 for 50);
        
        final_slug := base_slug;
        
        -- Check for uniqueness and add counter if needed
        WHILE EXISTS (SELECT 1 FROM blogs WHERE restaurant_id = input_restaurant_id AND slug = final_slug) LOOP
            counter := counter + 1;
            final_slug := base_slug || '-' || counter;
        END LOOP;
        
        RETURN final_slug;
    END;
    $$ LANGUAGE plpgsql;

    CREATE OR REPLACE FUNCTION calculate_reading_time(content TEXT)
    RETURNS INTEGER AS $$
    DECLARE
        word_count INTEGER;
        reading_time INTEGER;
    BEGIN
        -- Count words (split by whitespace)
        word_count := array_length(string_to_array(content, ' '), 1);
        
        -- Calculate reading time (assuming 200 words per minute)
        reading_time := GREATEST(1, CEIL(word_count::FLOAT / 200));
        
        RETURN reading_time;
    END;
    $$ LANGUAGE plpgsql;

    -- Create trigger to update updated_at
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

    RAISE NOTICE 'Blog system created successfully';
END $$;
