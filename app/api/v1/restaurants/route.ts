import { NextRequest, NextResponse } from 'next/server';
import { ApiResponseBuilder } from '@/lib/api-utils';
import { authenticateApiKey, API_PERMISSIONS } from '@/lib/api-auth';
import { supabase } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
  try {
    // Authenticate API key
    const authResult = await authenticateApiKey(request);
    if (!authResult.authenticated || !authResult.apiKey) {
      return ApiResponseBuilder.unauthorized(authResult.error || 'Authentication failed');
    }

    // Check permissions
    if (!authResult.apiKey.permissions.includes(API_PERMISSIONS.READ_RESTAURANT)) {
      return ApiResponseBuilder.forbidden('Insufficient permissions to read restaurant data');
    }

    // Extract query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100);
    const offset = (page - 1) * limit;

    // Build query with pagination
    let query = supabase
      .from('restaurants')
      .select(`
        id,
        name,
        subdomain,
        description,
        cuisine_type,
        phone,
        email,
        website,
        address,
        city,
        state,
        zip_code,
        country,
        latitude,
        longitude,
        logo_url,
        banner_url,
        social_media,
        operating_hours,
        template_config,
        is_active,
        created_at,
        updated_at
      `, { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: restaurants, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return ApiResponseBuilder.internal('Failed to fetch restaurants');
    }

    // Calculate pagination metadata
    const totalPages = Math.ceil((count || 0) / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    const response = ApiResponseBuilder.paginated(restaurants || [], {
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
