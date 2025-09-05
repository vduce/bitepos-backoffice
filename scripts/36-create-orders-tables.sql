-- Create orders and order_items tables for order management

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    table_number VARCHAR(10),
    customer_name VARCHAR(100),
    customer_phone VARCHAR(20),
    customer_email VARCHAR(100),
    order_status VARCHAR(20) DEFAULT 'active' CHECK (order_status IN ('active', 'completed', 'cancelled')),
    total_amount DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    final_amount DECIMAL(10,2) DEFAULT 0.00,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled')),
    payment_method VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    special_instructions TEXT,
    item_status VARCHAR(20) DEFAULT 'ordered' CHECK (item_status IN ('ordered', 'preparing', 'ready', 'served')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_id ON orders(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_orders_staff_id ON orders(staff_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON order_items(menu_item_id);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for orders
CREATE POLICY "Users can view orders from their restaurant" ON orders
    FOR SELECT USING (restaurant_id IN (
        SELECT restaurant_id FROM users WHERE id = auth.uid()
    ));

CREATE POLICY "Users can insert orders for their restaurant" ON orders
    FOR INSERT WITH CHECK (restaurant_id IN (
        SELECT restaurant_id FROM users WHERE id = auth.uid()
    ));

CREATE POLICY "Users can update orders from their restaurant" ON orders
    FOR UPDATE USING (restaurant_id IN (
        SELECT restaurant_id FROM users WHERE id = auth.uid()
    ));

-- Create RLS policies for order_items
CREATE POLICY "Users can view order items from their restaurant" ON order_items
    FOR SELECT USING (order_id IN (
        SELECT id FROM orders WHERE restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    ));

CREATE POLICY "Users can insert order items for their restaurant" ON order_items
    FOR INSERT WITH CHECK (order_id IN (
        SELECT id FROM orders WHERE restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    ));

CREATE POLICY "Users can update order items from their restaurant" ON order_items
    FOR UPDATE USING (order_id IN (
        SELECT id FROM orders WHERE restaurant_id IN (
            SELECT restaurant_id FROM users WHERE id = auth.uid()
        )
    ));

-- Create function to update order totals
CREATE OR REPLACE FUNCTION update_order_totals()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the order total when order items change
    UPDATE orders 
    SET 
        total_amount = (
            SELECT COALESCE(SUM(total_price), 0) 
            FROM order_items 
            WHERE order_id = COALESCE(NEW.order_id, OLD.order_id)
        ),
        final_amount = (
            SELECT COALESCE(SUM(total_price), 0) 
            FROM order_items 
            WHERE order_id = COALESCE(NEW.order_id, OLD.order_id)
        ),
        updated_at = NOW()
    WHERE id = COALESCE(NEW.order_id, OLD.order_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update order totals
DROP TRIGGER IF EXISTS trigger_update_order_totals_insert ON order_items;
CREATE TRIGGER trigger_update_order_totals_insert
    AFTER INSERT ON order_items
    FOR EACH ROW EXECUTE FUNCTION update_order_totals();

DROP TRIGGER IF EXISTS trigger_update_order_totals_update ON order_items;
CREATE TRIGGER trigger_update_order_totals_update
    AFTER UPDATE ON order_items
    FOR EACH ROW EXECUTE FUNCTION update_order_totals();

DROP TRIGGER IF EXISTS trigger_update_order_totals_delete ON order_items;
CREATE TRIGGER trigger_update_order_totals_delete
    AFTER DELETE ON order_items
    FOR EACH ROW EXECUTE FUNCTION update_order_totals();

-- Add some sample data for testing (optional)
-- This will be populated when orders are created through the app
