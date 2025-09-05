-- Create database functions for better performance

-- Function to get dashboard stats quickly
CREATE OR REPLACE FUNCTION get_dashboard_stats(p_restaurant_id UUID, p_start_date TIMESTAMP, p_end_date TIMESTAMP)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_orders', COUNT(*),
        'total_revenue', COALESCE(SUM(total_amount), 0),
        'active_orders', COUNT(*) FILTER (WHERE order_status = 'active'),
        'completed_orders', COUNT(*) FILTER (WHERE order_status = 'completed'),
        'pending_orders', COUNT(*) FILTER (WHERE order_status = 'pending')
    )
    INTO result
    FROM orders
    WHERE restaurant_id = p_restaurant_id
    AND created_at >= p_start_date
    AND created_at < p_end_date;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get popular menu items
CREATE OR REPLACE FUNCTION get_popular_items(p_restaurant_id UUID, p_limit INTEGER DEFAULT 5)
RETURNS TABLE(
    item_name TEXT,
    order_count BIGINT,
    total_quantity BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        mi.name,
        COUNT(oi.id) as order_count,
        SUM(oi.quantity) as total_quantity
    FROM menu_items mi
    JOIN order_items oi ON mi.id = oi.menu_item_id
    JOIN orders o ON oi.order_id = o.id
    WHERE mi.restaurant_id = p_restaurant_id
    AND o.created_at >= NOW() - INTERVAL '7 days'
    GROUP BY mi.id, mi.name
    ORDER BY total_quantity DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Function to get recent orders with items
CREATE OR REPLACE FUNCTION get_recent_orders(p_restaurant_id UUID, p_limit INTEGER DEFAULT 10)
RETURNS TABLE(
    order_id UUID,
    customer_name TEXT,
    total_amount DECIMAL,
    order_status TEXT,
    created_at TIMESTAMP,
    items_summary TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        o.id,
        o.customer_name,
        o.total_amount,
        o.order_status,
        o.created_at,
        STRING_AGG(oi.quantity || 'x ' || mi.name, ', ') as items_summary
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
    WHERE o.restaurant_id = p_restaurant_id
    GROUP BY o.id, o.customer_name, o.total_amount, o.order_status, o.created_at
    ORDER BY o.created_at DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_dashboard_stats(UUID, TIMESTAMP, TIMESTAMP) TO authenticated;
GRANT EXECUTE ON FUNCTION get_popular_items(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_recent_orders(UUID, INTEGER) TO authenticated;
