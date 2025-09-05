-- Ensure Gallery System Tables Exist
-- This script creates the gallery system if it doesn't exist

-- Create gallery_categories table if it doesn't exist (global categories, not restaurant-specific)
CREATE TABLE IF NOT EXISTS gallery_categories (
   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
   name VARCHAR(100) NOT NULL,
   name_de VARCHAR(100),
   description TEXT,
   description_de TEXT,
   display_order INTEGER DEFAULT 0,
   is_active BOOLEAN DEFAULT true,
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create gallery_images table if it doesn't exist (restaurant-specific images)
CREATE TABLE IF NOT EXISTS gallery_images (
   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
   restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
   category_id UUID REFERENCES gallery_categories(id) ON DELETE SET NULL,
   title VARCHAR(200) NOT NULL,
   title_de VARCHAR(200),
   description TEXT,
   description_de TEXT,
   image_url TEXT NOT NULL,
   alt_text VARCHAR(200),
   alt_text_de VARCHAR(200),
   display_order INTEGER DEFAULT 0,
   is_featured BOOLEAN DEFAULT false,
   is_active BOOLEAN DEFAULT true,
   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default gallery categories if they don't exist
INSERT INTO gallery_categories (name, name_de, description, description_de, display_order)
SELECT 'Food', 'Essen', 'Delicious dishes and culinary creations', 'Köstliche Gerichte und kulinarische Kreationen', 1
WHERE NOT EXISTS (SELECT 1 FROM gallery_categories WHERE name = 'Food');

INSERT INTO gallery_categories (name, name_de, description, description_de, display_order)
SELECT 'Interior', 'Innenraum', 'Restaurant ambiance and interior design', 'Restaurant-Atmosphäre und Innenarchitektur', 2
WHERE NOT EXISTS (SELECT 1 FROM gallery_categories WHERE name = 'Interior');

INSERT INTO gallery_categories (name, name_de, description, description_de, display_order)
SELECT 'Events', 'Veranstaltungen', 'Special events and celebrations', 'Besondere Veranstaltungen und Feiern', 3
WHERE NOT EXISTS (SELECT 1 FROM gallery_categories WHERE name = 'Events');

INSERT INTO gallery_categories (name, name_de, description, description_de, display_order)
SELECT 'Team', 'Team', 'Our talented chefs and staff', 'Unsere talentierten Köche und Mitarbeiter', 4
WHERE NOT EXISTS (SELECT 1 FROM gallery_categories WHERE name = 'Team');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_gallery_images_restaurant_id ON gallery_images(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_category_id ON gallery_images(category_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_active ON gallery_images(is_active);
CREATE INDEX IF NOT EXISTS idx_gallery_categories_active ON gallery_categories(is_active);

-- Enable RLS on gallery tables
ALTER TABLE gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for gallery_categories (public read access since they're global)
DROP POLICY IF EXISTS "Gallery categories are viewable by everyone" ON gallery_categories;
CREATE POLICY "Gallery categories are viewable by everyone" ON gallery_categories
   FOR SELECT USING (true);

-- Create RLS policies for gallery_images
DROP POLICY IF EXISTS "Gallery images are viewable by everyone" ON gallery_images;
CREATE POLICY "Gallery images are viewable by everyone" ON gallery_images
   FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage their restaurant gallery images" ON gallery_images;
CREATE POLICY "Users can manage their restaurant gallery images" ON gallery_images
   FOR ALL USING (
       restaurant_id IN (
           SELECT r.id FROM restaurants r 
           WHERE r.user_id = auth.uid()
       )
   );

-- Grant necessary permissions
GRANT SELECT ON gallery_categories TO anon, authenticated;
GRANT SELECT ON gallery_images TO anon, authenticated;
GRANT ALL ON gallery_images TO authenticated;

-- Update timestamps trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_gallery_categories_updated_at ON gallery_categories;
CREATE TRIGGER update_gallery_categories_updated_at
    BEFORE UPDATE ON gallery_categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_gallery_images_updated_at ON gallery_images;
CREATE TRIGGER update_gallery_images_updated_at
    BEFORE UPDATE ON gallery_images
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
