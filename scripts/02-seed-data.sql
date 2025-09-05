-- Insert sample restaurant
INSERT INTO restaurants (
    id,
    name,
    email,
    phone,
    address,
    city,
    postal_code,
    subscription_plan,
    opening_hours
) VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'Gasthaus Zur Alten Post',
    'info@zuraltenppost.de',
    '+49 30 12345678',
    'Hauptstraße 123',
    'Berlin',
    '10115',
    'silver',
    '{
        "monday": {"open": "11:00", "close": "22:00", "closed": false},
        "tuesday": {"open": "11:00", "close": "22:00", "closed": false},
        "wednesday": {"open": "11:00", "close": "22:00", "closed": false},
        "thursday": {"open": "11:00", "close": "22:00", "closed": false},
        "friday": {"open": "11:00", "close": "23:00", "closed": false},
        "saturday": {"open": "11:00", "close": "23:00", "closed": false},
        "sunday": {"open": "12:00", "close": "21:00", "closed": false}
    }'
);

-- Insert restaurant owner user
INSERT INTO users (
    id,
    restaurant_id,
    email,
    password_hash,
    first_name,
    last_name,
    role,
    email_verified
) VALUES (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440000',
    'owner@zuraltenppost.de',
    '$2b$10$rQZ8fBNfQqzGQqzGQqzGQOeKf8fBNfQqzGQqzGQqzGQOeKf8fBNfQq', -- password: "password123"
    'Hans',
    'Mueller',
    'restaurant_owner',
    true
);

-- Insert sample menu categories
INSERT INTO menu_categories (restaurant_id, name, name_en, category_type, display_order) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'Vorspeisen', 'Appetizers', 'vorspeisen', 1),
('550e8400-e29b-41d4-a716-446655440000', 'Hauptspeisen', 'Main Courses', 'hauptspeisen', 2),
('550e8400-e29b-41d4-a716-446655440000', 'Nachspeisen', 'Desserts', 'nachspeisen', 3),
('550e8400-e29b-41d4-a716-446655440000', 'Bier', 'Beer', 'bier', 4),
('550e8400-e29b-41d4-a716-446655440000', 'Wein', 'Wine', 'wein', 5),
('550e8400-e29b-41d4-a716-446655440000', 'Spirituosen', 'Spirits', 'spirituosen', 6);

-- Insert sample restaurant tables
INSERT INTO restaurant_tables (restaurant_id, table_number, table_name, seating_capacity) VALUES
('550e8400-e29b-41d4-a716-446655440000', '1', 'Tisch 1', 4),
('550e8400-e29b-41d4-a716-446655440000', '2', 'Tisch 2', 2),
('550e8400-e29b-41d4-a716-446655440000', '3', 'Tisch 3', 6),
('550e8400-e29b-41d4-a716-446655440000', '4', 'Tisch 4', 4),
('550e8400-e29b-41d4-a716-446655440000', '5', 'Tisch 5', 8);
