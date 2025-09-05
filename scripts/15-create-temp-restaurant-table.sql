-- Drop the table if it exists to start fresh
DROP TABLE IF EXISTS temp_restaurant_registrations CASCADE;

-- Create temporary restaurant registration table
CREATE TABLE temp_restaurant_registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_email TEXT NOT NULL UNIQUE,
  restaurant_name TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'US',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Create index for faster lookups
CREATE INDEX idx_temp_restaurant_registrations_email ON temp_restaurant_registrations(user_email);
CREATE INDEX idx_temp_restaurant_registrations_expires ON temp_restaurant_registrations(expires_at);

-- Enable RLS on temp table (required for Supabase)
ALTER TABLE temp_restaurant_registrations ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anonymous users to INSERT
-- This is the key policy that allows signup without authentication
CREATE POLICY "Allow anonymous users to insert temp registrations" 
ON temp_restaurant_registrations 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- Create policy to allow authenticated users to SELECT their own data
CREATE POLICY "Allow authenticated users to select own temp registrations" 
ON temp_restaurant_registrations 
FOR SELECT 
TO authenticated 
USING (user_email = auth.email());

-- Create policy to allow authenticated users to DELETE their own data
CREATE POLICY "Allow authenticated users to delete own temp registrations" 
ON temp_restaurant_registrations 
FOR DELETE 
TO authenticated 
USING (user_email = auth.email());

-- Function to clean up expired temp registrations
CREATE OR REPLACE FUNCTION cleanup_expired_temp_registrations()
RETURNS void AS $$
BEGIN
  DELETE FROM temp_restaurant_registrations 
  WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test the policies by checking they exist
SELECT schemaname, tablename, policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'temp_restaurant_registrations';
