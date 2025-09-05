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
    if (!authResult.apiKey.permissions.includes(API_PERMISSIONS.READ_RESTAURANT)) {
      return ApiResponseBuilder.forbidden('Insufficient permissions to read restaurant data');
    }

    const { restaurantId } = params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(restaurantId)) {
      return ApiResponseBuilder.validation('Invalid restaurant ID format');
    }

    // Get restaurant details
    const { data: restaurant, error } = await supabase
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
      `)
      .eq('id', restaurantId)
      .eq('is_active', true)
      .single();

    if (error || !restaurant) {
      return ApiResponseBuilder.notFound('Restaurant not found');
    }

    // Check if API key has access to this specific restaurant
    if (authResult.apiKey.restaurant_id && authResult.apiKey.restaurant_id !== restaurantId) {
      return ApiResponseBuilder.forbidden('Access denied to this restaurant');
    }

    const response = ApiResponseBuilder.success(restaurant);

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
