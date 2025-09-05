-- Add subdomain column to restaurants table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'restaurants' AND column_name = 'subdomain') THEN
        ALTER TABLE restaurants ADD COLUMN subdomain VARCHAR(50) UNIQUE;
    END IF;
END $$;

-- Insert sample German restaurant data
INSERT INTO restaurants (
    id, name, description, address, city, postal_code, country, 
    phone, email, subdomain, primary_color, secondary_color, 
    created_at, updated_at
) VALUES (
    'gastro-sample-id',
    'Gasthaus Zur Alten Mühle',
    'Authentic German Cuisine & Fine Dining',
    'Hauptstraße 42',
    'München',
    '80331',
    'Deutschland',
    '+49 89 123 456 789',
    'info@gasthaus-muehle.de',
    'gastro',
    '#374151',
    '#14B8A6',
    NOW(),
    NOW()
) ON CONFLICT (subdomain) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    address = EXCLUDED.address,
    city = EXCLUDED.city,
    postal_code = EXCLUDED.postal_code,
    country = EXCLUDED.country,
    phone = EXCLUDED.phone,
    email = EXCLUDED.email,
    primary_color = EXCLUDED.primary_color,
    secondary_color = EXCLUDED.secondary_color,
    updated_at = NOW();

-- Create menu categories for the sample restaurant
INSERT INTO menu_categories (
    id, restaurant_id, name, display_order, created_at, updated_at
) VALUES 
    ('mains-category', 'gastro-sample-id', 'Hauptgerichte', 1, NOW(), NOW()),
    ('appetizers-category', 'gastro-sample-id', 'Vorspeisen', 2, NOW(), NOW()),
    ('desserts-category', 'gastro-sample-id', 'Nachspeisen', 3, NOW(), NOW()),
    ('beverages-category', 'gastro-sample-id', 'Getränke', 4, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    display_order = EXCLUDED.display_order,
    updated_at = NOW();

-- Create sample menu items
INSERT INTO menu_items (
    id, restaurant_id, category_id, name, description, price, 
    is_available, is_vegetarian, is_non_veg, allergens, 
    created_at, updated_at
) VALUES 
    ('schnitzel-item', 'gastro-sample-id', 'mains-category', 'Wiener Schnitzel', 
     'Traditional breaded veal cutlet served with potato salad and lingonberry sauce', 
     24.50, true, false, true, 'gluten, eggs', NOW(), NOW()),
    
    ('sauerbraten-item', 'gastro-sample-id', 'mains-category', 'Sauerbraten', 
     'Slow-roasted marinated beef with red cabbage and potato dumplings', 
     26.90, true, false, true, null, NOW(), NOW()),
     
    ('currywurst-item', 'gastro-sample-id', 'mains-category', 'Currywurst', 
     'Grilled bratwurst with curry ketchup and crispy fries', 
     14.90, true, false, true, 'gluten', NOW(), NOW()),
     
    ('apfelstrudel-item', 'gastro-sample-id', 'desserts-category', 'Apfelstrudel', 
     'Homemade apple strudel with vanilla sauce and whipped cream', 
     8.90, true, true, false, 'gluten, dairy, eggs', NOW(), NOW()),
     
    ('schwarzwalder-item', 'gastro-sample-id', 'desserts-category', 'Schwarzwälder Kirschtorte', 
     'Traditional Black Forest cake with cherries, chocolate and whipped cream', 
     9.50, true, true, false, 'gluten, dairy, eggs', NOW(), NOW()),
     
    ('weisswurst-item', 'gastro-sample-id', 'appetizers-category', 'Weißwurst', 
     'Traditional Bavarian white sausage with sweet mustard and pretzel', 
     12.90, true, false, true, 'gluten', NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    is_available = EXCLUDED.is_available,
    is_vegetarian = EXCLUDED.is_vegetarian,
    is_non_veg = EXCLUDED.is_non_veg,
    allergens = EXCLUDED.allergens,
    updated_at = NOW();
