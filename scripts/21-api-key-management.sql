-- API Key Management Schema
-- Add tables for API key management and usage tracking

-- API Keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key_hash VARCHAR(64) UNIQUE NOT NULL, -- SHA256 hash of the API key
  name VARCHAR(255) NOT NULL, -- Human-readable name for the key
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  permissions TEXT[] DEFAULT '{}', -- Array of permission strings
  rate_limit INTEGER DEFAULT 1000, -- Requests per hour
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_by UUID, -- User who created the key
  
  CONSTRAINT valid_permissions CHECK (array_length(permissions, 1) > 0)
);

-- API Usage tracking table
CREATE TABLE IF NOT EXISTS api_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  api_key_id UUID REFERENCES api_keys(id) ON DELETE CASCADE,
  endpoint VARCHAR(255) NOT NULL,
  method VARCHAR(10) NOT NULL,
  requests_count INTEGER DEFAULT 1,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(api_key_id, endpoint, method, date)
);

-- API Request logs (for debugging and analytics)
CREATE TABLE IF NOT EXISTS api_request_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
  request_id VARCHAR(50),
  endpoint VARCHAR(255) NOT NULL,
  method VARCHAR(10) NOT NULL,
  status_code INTEGER,
  response_time_ms INTEGER,
  user_agent TEXT,
  ip_address INET,
  request_size INTEGER,
  response_size INTEGER,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX(api_key_id, created_at),
  INDEX(endpoint, created_at),
  INDEX(created_at)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_api_keys_restaurant_id ON api_keys(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_active ON api_keys(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_api_keys_expires_at ON api_keys(expires_at) WHERE expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_api_usage_key_date ON api_usage(api_key_id, date);
CREATE INDEX IF NOT EXISTS idx_api_usage_date ON api_usage(date);

CREATE INDEX IF NOT EXISTS idx_api_logs_key_created ON api_request_logs(api_key_id, created_at);
CREATE INDEX IF NOT EXISTS idx_api_logs_endpoint_created ON api_request_logs(endpoint, created_at);

-- Function to automatically update api_usage on each request
CREATE OR REPLACE FUNCTION increment_api_usage(
  p_api_key_id UUID,
  p_endpoint VARCHAR(255),
  p_method VARCHAR(10)
) RETURNS void AS $$
BEGIN
  INSERT INTO api_usage (api_key_id, endpoint, method, date, requests_count)
  VALUES (p_api_key_id, p_endpoint, p_method, CURRENT_DATE, 1)
  ON CONFLICT (api_key_id, endpoint, method, date)
  DO UPDATE SET 
    requests_count = api_usage.requests_count + 1,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to clean up old API logs (run daily)
CREATE OR REPLACE FUNCTION cleanup_api_logs() RETURNS void AS $$
BEGIN
  -- Keep logs for 30 days
  DELETE FROM api_request_logs 
  WHERE created_at < NOW() - INTERVAL '30 days';
  
  -- Keep usage data for 1 year
  DELETE FROM api_usage 
  WHERE date < CURRENT_DATE - INTERVAL '1 year';
END;
$$ LANGUAGE plpgsql;

-- View for API key analytics
CREATE OR REPLACE VIEW api_key_analytics AS
SELECT 
  ak.id,
  ak.name,
  ak.restaurant_id,
  r.name as restaurant_name,
  ak.is_active,
  ak.rate_limit,
  ak.created_at,
  ak.last_used_at,
  ak.expires_at,
  COALESCE(usage_stats.total_requests, 0) as total_requests,
  COALESCE(usage_stats.requests_today, 0) as requests_today,
  COALESCE(usage_stats.requests_this_month, 0) as requests_this_month,
  CASE 
    WHEN ak.expires_at IS NULL THEN 'never'
    WHEN ak.expires_at > NOW() THEN 'active'
    ELSE 'expired'
  END as status
FROM api_keys ak
LEFT JOIN restaurants r ON ak.restaurant_id = r.id
LEFT JOIN (
  SELECT 
    api_key_id,
    SUM(requests_count) as total_requests,
    SUM(CASE WHEN date = CURRENT_DATE THEN requests_count ELSE 0 END) as requests_today,
    SUM(CASE WHEN date >= DATE_TRUNC('month', CURRENT_DATE) THEN requests_count ELSE 0 END) as requests_this_month
  FROM api_usage
  GROUP BY api_key_id
) usage_stats ON ak.id = usage_stats.api_key_id;

-- Insert default API permissions
INSERT INTO api_keys (
  key_hash, 
  name, 
  restaurant_id, 
  permissions, 
  rate_limit,
  created_by
) SELECT 
  'demo_hash_' || r.id::text,
  'Demo API Key for ' || r.name,
  r.id,
  ARRAY['restaurant:read', 'menu:read', 'blogs:read', 'gallery:read'],
  1000,
  r.user_id
FROM restaurants r
WHERE NOT EXISTS (
  SELECT 1 FROM api_keys WHERE restaurant_id = r.id
)
LIMIT 5; -- Only create for first 5 restaurants as demo

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON api_keys TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON api_usage TO authenticated;
GRANT SELECT, INSERT ON api_request_logs TO authenticated;
GRANT SELECT ON api_key_analytics TO authenticated;
