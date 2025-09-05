-- Fix QR code column length to handle base64 data URLs
-- This script updates the database schema to support longer QR code data

-- Update restaurant_tables to handle longer QR code URLs
ALTER TABLE restaurant_tables 
ALTER COLUMN qr_code_url TYPE TEXT,
ALTER COLUMN qr_code_data TYPE TEXT;

-- Clear any truncated QR code data that might be corrupted
UPDATE restaurant_tables 
SET qr_code_url = NULL, qr_code_data = NULL 
WHERE qr_code_url IS NOT NULL AND LENGTH(qr_code_url) >= 500;

-- Add index for better performance on QR code lookups
CREATE INDEX IF NOT EXISTS idx_restaurant_tables_qr_code ON restaurant_tables(qr_code_url) WHERE qr_code_url IS NOT NULL;

COMMIT;
