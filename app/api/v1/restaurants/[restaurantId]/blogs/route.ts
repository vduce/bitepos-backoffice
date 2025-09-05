import { NextRequest, NextResponse } from 'next/server';
import { ApiResponseBuilder } from '@/lib/api-utils';
import { authenticateApiKey, API_PERMISSIONS } from '@/lib/api-auth';
import { supabase } from '@/lib/supabase-server';

export async function GET(
  request: NextRequest,
  { params }: { params: { restaurantId: string } }
) {
  try {
    // Authenticate API key
    const authResult = await authenticateApiKey(request);
    if (!authResult.authenticated || !authResult.apiKey) {
      return ApiResponseBuilder.unauthorized(authResult.error || 'Authentication failed');
    }

    // Check permissions
    if (!authResult.apiKey.permissions.includes(API_PERMISSIONS.READ_BLOGS)) {
      return ApiResponseBuilder.forbidden('Insufficient permissions to read blog data');
    }

    const { restaurantId } = params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(restaurantId)) {
      return ApiResponseBuilder.validation('Invalid restaurant ID format');
    }

    // Check if API key has access to this specific restaurant
    if (authResult.apiKey.restaurant_id && authResult.apiKey.restaurant_id !== restaurantId) {
      return ApiResponseBuilder.forbidden('Access denied to this restaurant');
    }

    // Extract query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100);
    const offset = (page - 1) * limit;
    const publishedOnly = url.searchParams.get('published_only') !== 'false'; // Default to true
    const tag = url.searchParams.get('tag');

    // Build query
    let query = supabase
      .from('blogs')
      .select(`
        id,
        restaurant_id,
        title,
        content,
        excerpt,
        featured_image,
        author,
        tags,
        seo_title,
        seo_description,
        is_published,
        published_at,
        reading_time,
        view_count,
        created_at,
        updated_at
      `, { count: 'exact' })
      .eq('restaurant_id', restaurantId)
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    // Apply filters
    if (publishedOnly) {
      query = query.eq('is_published', true);
    }

    if (tag) {
      query = query.contains('tags', [tag]);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: blogPosts, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return ApiResponseBuilder.internal('Failed to fetch blog posts');
    }

    const response = ApiResponseBuilder.paginated(blogPosts || [], {
      page,
      limit,
      total: count || 0,
    });

    return NextResponse.json(response, {
      headers: {
        ...authResult.rateLimitHeaders,
      },
    });

  } catch (error) {
    console.error('API error:', error);
    return ApiResponseBuilder.internal('An unexpected error occurred');
  }
}
