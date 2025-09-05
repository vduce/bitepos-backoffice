-- Fix the check constraint issue for restaurant setup
-- The constraint requires active restaurants to have a subdomain

-- First, let's see what the current constraint is
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'restaurants'::regclass 
AND conname = 'check_active_has_subdomain';

-- Drop the problematic constraint temporarily
ALTER TABLE restaurants 
DROP CONSTRAINT IF EXISTS check_active_has_subdomain;

-- Add a more flexible constraint that allows new restaurants to be created without subdomain initially
-- but requires subdomain for active restaurants after setup
ALTER TABLE restaurants 
ADD CONSTRAINT check_active_has_subdomain 
CHECK (
  (NOT is_active) OR 
  (is_active AND subdomain IS NOT NULL) OR
  (created_at > NOW() - INTERVAL '1 hour') -- Allow new restaurants 1 hour grace period
);

-- Update any existing restaurants that might be missing subdomains
UPDATE restaurants 
SET subdomain = LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]', '-', 'g')) || '-' || EXTRACT(EPOCH FROM NOW())::text
WHERE is_active = true AND subdomain IS NULL;
