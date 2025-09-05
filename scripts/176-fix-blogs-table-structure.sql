-- Fix blogs table structure - add missing columns
-- This script adds the missing author column and other essential blog fields

DO $$
BEGIN
    RAISE NOTICE '=== FIXING BLOGS TABLE STRUCTURE ===';
    RAISE NOTICE 'Timestamp: %', NOW();
END $$;

-- Check current blogs table structure
DO $$
DECLARE
    column_record RECORD;
BEGIN
    RAISE NOTICE '=== CURRENT BLOGS TABLE STRUCTURE ===';
    
    FOR column_record IN 
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'blogs' AND table_schema = 'public'
        ORDER BY ordinal_position
    LOOP
        RAISE NOTICE '  Column: % (%, nullable: %, default: %)', 
            column_record.column_name, 
            column_record.data_type, 
            column_record.is_nullable, 
            COALESCE(column_record.column_default, 'none');
    END LOOP;
END $$;

-- Add missing columns to blogs table
DO $$
DECLARE
    column_exists BOOLEAN;
BEGIN
    RAISE NOTICE '=== ADDING MISSING COLUMNS ===';
    
    -- Add author column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'author' AND table_schema = 'public'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN author VARCHAR(255) DEFAULT 'Admin';
        RAISE NOTICE 'Added author column to blogs table';
    ELSE
        RAISE NOTICE 'author column already exists';
    END IF;
    
    -- Add reading_time column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'reading_time' AND table_schema = 'public'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN reading_time INTEGER;
        RAISE NOTICE 'Added reading_time column to blogs table';
    ELSE
        RAISE NOTICE 'reading_time column already exists';
    END IF;
    
    -- Add tags column (JSON array)
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'tags' AND table_schema = 'public'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN tags TEXT[];
        RAISE NOTICE 'Added tags column to blogs table';
    ELSE
        RAISE NOTICE 'tags column already exists';
    END IF;
    
    -- Add published_at column if missing
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'published_at' AND table_schema = 'public'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN published_at TIMESTAMP WITH TIME ZONE;
        RAISE NOTICE 'Added published_at column to blogs table';
        
        -- Update existing published blogs with published_at = created_at
        UPDATE blogs 
        SET published_at = created_at 
        WHERE status = 'published' AND published_at IS NULL;
        RAISE NOTICE 'Updated existing published blogs with published_at dates';
    ELSE
        RAISE NOTICE 'published_at column already exists';
    END IF;
    
    -- Add is_featured column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'blogs' AND column_name = 'is_featured' AND table_schema = 'public'
    ) INTO column_exists;
    
    IF NOT column_exists THEN
        ALTER TABLE blogs ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;
        RAISE NOTICE 'Added is_featured column to blogs table';
    ELSE
        RAISE NOTICE 'is_featured column already exists';
    END IF;
END $$;

-- Update existing blog posts with default values
DO $$
DECLARE
    updated_count INTEGER := 0;
    blog_record RECORD;
BEGIN
    RAISE NOTICE '=== UPDATING EXISTING BLOG POSTS ===';
    
    -- Update blogs with missing author
    UPDATE blogs 
    SET author = 'Admin' 
    WHERE author IS NULL OR author = '';
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    IF updated_count > 0 THEN
        RAISE NOTICE 'Updated % blogs with default author', updated_count;
    END IF;
    
    -- Update blogs with missing published_at for published posts
    UPDATE blogs 
    SET published_at = created_at 
    WHERE status = 'published' AND published_at IS NULL;
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    IF updated_count > 0 THEN
        RAISE NOTICE 'Updated % published blogs with published_at dates', updated_count;
    END IF;
    
    -- Calculate reading time for existing blogs (rough estimate: 200 words per minute)
    FOR blog_record IN 
        SELECT id, content, content_de
        FROM blogs 
        WHERE reading_time IS NULL
    LOOP
        DECLARE
            word_count INTEGER := 0;
            estimated_time INTEGER := 0;
        BEGIN
            -- Count words in content (rough estimate)
            word_count := array_length(string_to_array(COALESCE(blog_record.content, ''), ' '), 1);
            
            -- Add German content word count if exists
            IF blog_record.content_de IS NOT NULL THEN
                word_count := word_count + array_length(string_to_array(blog_record.content_de, ' '), 1);
                word_count := word_count / 2; -- Average for bilingual content
            END IF;
            
            -- Calculate reading time (200 words per minute, minimum 1 minute)
            estimated_time := GREATEST(1, ROUND(word_count / 200.0));
            
            UPDATE blogs 
            SET reading_time = estimated_time 
            WHERE id = blog_record.id;
            
            updated_count := updated_count + 1;
        END;
    END LOOP;
    
    IF updated_count > 0 THEN
        RAISE NOTICE 'Updated % blogs with estimated reading times', updated_count;
    END IF;
END $$;

-- Create indexes for better performance
DO $$
BEGIN
    RAISE NOTICE '=== CREATING INDEXES ===';
    
    -- Index on restaurant_id and status for faster blog queries
    BEGIN
        CREATE INDEX IF NOT EXISTS idx_blogs_restaurant_status 
        ON blogs(restaurant_id, status);
        RAISE NOTICE 'Created index on restaurant_id and status';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Index on restaurant_id and status already exists or failed: %', SQLERRM;
    END;
    
    -- Index on published_at for ordering
    BEGIN
        CREATE INDEX IF NOT EXISTS idx_blogs_published_at 
        ON blogs(published_at DESC) WHERE status = 'published';
        RAISE NOTICE 'Created index on published_at';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Index on published_at already exists or failed: %', SQLERRM;
    END;
    
    -- Index on is_featured for featured posts
    BEGIN
        CREATE INDEX IF NOT EXISTS idx_blogs_featured 
        ON blogs(is_featured) WHERE is_featured = TRUE;
        RAISE NOTICE 'Created index on is_featured';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Index on is_featured already exists or failed: %', SQLERRM;
    END;
END $$;

-- Verify the final structure
DO $$
DECLARE
    column_record RECORD;
    blog_count INTEGER;
    published_count INTEGER;
    featured_count INTEGER;
BEGIN
    RAISE NOTICE '=== FINAL BLOGS TABLE STRUCTURE ===';
    
    FOR column_record IN 
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'blogs' AND table_schema = 'public'
        ORDER BY ordinal_position
    LOOP
        RAISE NOTICE '  ✓ %: % (nullable: %, default: %)', 
            column_record.column_name, 
            column_record.data_type, 
            column_record.is_nullable, 
            COALESCE(column_record.column_default, 'none');
    END LOOP;
    
    -- Show blog statistics
    SELECT COUNT(*) INTO blog_count FROM blogs;
    SELECT COUNT(*) INTO published_count FROM blogs WHERE status = 'published';
    SELECT COUNT(*) INTO featured_count FROM blogs WHERE is_featured = TRUE;
    
    RAISE NOTICE '=== BLOG STATISTICS ===';
    RAISE NOTICE 'Total blogs: %', blog_count;
    RAISE NOTICE 'Published blogs: %', published_count;
    RAISE NOTICE 'Featured blogs: %', featured_count;
END $$;

-- Final success message
DO $$
BEGIN
    RAISE NOTICE '=== BLOGS TABLE STRUCTURE FIXED ===';
    RAISE NOTICE 'All required columns have been added and existing data updated.';
    RAISE NOTICE 'The blog system should now work without column errors.';
END $$;
