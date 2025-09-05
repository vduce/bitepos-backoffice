-- Create gallery categories table
CREATE TABLE IF NOT EXISTS gallery_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_de VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert predefined categories
INSERT INTO gallery_categories (name, name_de) VALUES
('All', 'Alle'),
('Interior', 'Innenbereich'),
('Food', 'Essen'),
('Kitchen', 'Küche'),
('Drinks', 'Getränke'),
('Exterior', 'Außenbereich'),
('Service', 'Service')
ON CONFLICT DO NOTHING;

-- Create gallery images table
CREATE TABLE IF NOT EXISTS gallery_images (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES gallery_categories(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    title_de VARCHAR(255),
    description TEXT,
    description_de TEXT,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),
    alt_text_de VARCHAR(255),
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_gallery_images_restaurant_id ON gallery_images(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_category_id ON gallery_images(category_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_display_order ON gallery_images(display_order);

-- Enable RLS
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view gallery images for their restaurant" ON gallery_images
    FOR SELECT USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON u.id = r.user_id
            WHERE u.id = auth.uid()
        )
    );

CREATE POLICY "Users can insert gallery images for their restaurant" ON gallery_images
    FOR INSERT WITH CHECK (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON u.id = r.user_id
            WHERE u.id = auth.uid()
        )
    );

CREATE POLICY "Users can update gallery images for their restaurant" ON gallery_images
    FOR UPDATE USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON u.id = r.user_id
            WHERE u.id = auth.uid()
        )
    );

CREATE POLICY "Users can delete gallery images for their restaurant" ON gallery_images
    FOR DELETE USING (
        restaurant_id IN (
            SELECT r.id FROM restaurants r
            JOIN users u ON u.id = r.user_id
            WHERE u.id = auth.uid()
        )
    );

-- Create storage bucket for gallery images
INSERT INTO storage.buckets (id, name, public) VALUES ('gallery-images', 'gallery-images', true)
ON CONFLICT DO NOTHING;

-- Create storage policies
CREATE POLICY "Users can upload gallery images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'gallery-images');

CREATE POLICY "Users can view gallery images" ON storage.objects
    FOR SELECT USING (bucket_id = 'gallery-images');

CREATE POLICY "Users can update gallery images" ON storage.objects
    FOR UPDATE USING (bucket_id = 'gallery-images');

CREATE POLICY "Users can delete gallery images" ON storage.objects
    FOR DELETE USING (bucket_id = 'gallery-images');
