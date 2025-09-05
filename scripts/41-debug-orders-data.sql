-- Debug script to check orders data
SELECT 
  o.id,
  o.restaurant_id,
  o.customer_name,
  o.order_status,
  o.total_amount,
  o.created_at,
  COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.restaurant_id, o.customer_name, o.order_status, o.total_amount, o.created_at
ORDER BY o.created_at DESC
LIMIT 10;

-- Check if we have any orders at all
SELECT COUNT(*) as total_orders FROM orders;

-- Check order items
SELECT 
  oi.id,
  oi.order_id,
  oi.menu_item_id,
  oi.quantity,
  mi.name as menu_item_name
FROM order_items oi
LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
LIMIT 10;

-- Check menu items exist
SELECT COUNT(*) as total_menu_items FROM menu_items;
