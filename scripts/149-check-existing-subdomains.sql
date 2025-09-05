-- Check existing restaurant subdomains
SELECT 
  id,
  name,
  subdomain,
  is_active,
  created_at
FROM restaurants
ORDER BY created_at DESC;

-- Check if 'indefusion' subdomain exists
SELECT 
  id,
  name,
  subdomain,
  is_active
FROM restaurants 
WHERE subdomain = 'indefusion';

-- If no 'indefusion' subdomain exists, let's see what we have
SELECT 
  COUNT(*) as total_restaurants,
  COUNT(CASE WHEN subdomain IS NOT NULL THEN 1 END) as restaurants_with_subdomain,
  COUNT(CASE WHEN is_active = true THEN 1 END) as active_restaurants
FROM restaurants;
