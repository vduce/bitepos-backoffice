-- Fix staff authentication function return types
DROP FUNCTION IF EXISTS authenticate_staff(text, text);

CREATE OR REPLACE FUNCTION authenticate_staff(p_email text, p_password text)
RETURNS TABLE(
  id uuid,
  email text,
  first_name text,
  last_name text,
  role text,
  restaurant_id uuid,
  restaurant_name text
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if user exists and is staff
  RETURN QUERY
  SELECT 
    u.id::uuid,
    u.email::text,
    u.first_name::text,
    u.last_name::text,
    u.role::text,
    u.restaurant_id::uuid,
    r.name::text as restaurant_name
  FROM users u
  JOIN restaurants r ON u.restaurant_id = r.id
  WHERE u.email = p_email
    AND u.role IN ('waiter', 'chef')
    AND u.is_active = true
    AND u.password_hash IS NOT NULL
    AND crypt(p_password, u.password_hash) = u.password_hash;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION authenticate_staff(text, text) TO anon, authenticated;
