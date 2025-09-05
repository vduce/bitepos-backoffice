import { OpenAPIV3 } from 'openapi-types';

export const openApiSpec: OpenAPIV3.Document = {
  openapi: '3.0.0',
  info: {
    title: 'Restaurant Platform API',
    version: '1.0.0',
    description: 'Comprehensive REST API for restaurant website data including menus, blogs, gallery, and restaurant information. Perfect for building custom frontends and integrations.',
    contact: {
      name: 'API Support',
      email: 'api-support@restaurant-platform.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'https://your-domain.com/api/v1',
      description: 'Production API',
    },
    {
      url: 'http://localhost:3000/api/v1',
      description: 'Development API',
    },
  ],
  security: [
    {
      ApiKeyAuth: [],
    },
  ],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'X-API-Key',
        description: 'API key for authentication',
      },
    },
    schemas: {
      Restaurant: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          subdomain: { type: 'string' },
          description: { type: 'string', nullable: true },
          cuisine_type: { type: 'string', nullable: true },
          phone: { type: 'string', nullable: true },
          email: { type: 'string', format: 'email', nullable: true },
          website: { type: 'string', format: 'uri', nullable: true },
          address: { type: 'string', nullable: true },
          city: { type: 'string', nullable: true },
          state: { type: 'string', nullable: true },
          zip_code: { type: 'string', nullable: true },
          country: { type: 'string', nullable: true },
          latitude: { type: 'number', nullable: true },
          longitude: { type: 'number', nullable: true },
          logo_url: { type: 'string', format: 'uri', nullable: true },
          banner_url: { type: 'string', format: 'uri', nullable: true },
          social_media: {
            type: 'object',
            properties: {
              facebook: { type: 'string', nullable: true },
              instagram: { type: 'string', nullable: true },
              twitter: { type: 'string', nullable: true },
              tiktok: { type: 'string', nullable: true },
            },
          },
          operating_hours: {
            type: 'object',
            properties: {
              monday: { type: 'string', nullable: true },
              tuesday: { type: 'string', nullable: true },
              wednesday: { type: 'string', nullable: true },
              thursday: { type: 'string', nullable: true },
              friday: { type: 'string', nullable: true },
              saturday: { type: 'string', nullable: true },
              sunday: { type: 'string', nullable: true },
            },
          },
          template_config: {
            type: 'object',
            properties: {
              template_id: { type: 'string' },
              colors: {
                type: 'object',
                properties: {
                  primary: { type: 'string' },
                  secondary: { type: 'string' },
                  accent: { type: 'string' },
                  background: { type: 'string' },
                  text: { type: 'string' },
                },
              },
              fonts: {
                type: 'object',
                properties: {
                  heading: { type: 'string' },
                  body: { type: 'string' },
                },
              },
              layout: {
                type: 'object',
                properties: {
                  header_style: { type: 'string' },
                  footer_style: { type: 'string' },
                  hero_layout: { type: 'string' },
                },
              },
            },
          },
          is_active: { type: 'boolean' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
        required: ['id', 'name', 'subdomain'],
      },
      MenuItem: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          restaurant_id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          price: { type: 'number', minimum: 0 },
          category: { type: 'string' },
          image_url: { type: 'string', format: 'uri', nullable: true },
          is_available: { type: 'boolean' },
          allergens: {
            type: 'array',
            items: { type: 'string' },
          },
          dietary_info: {
            type: 'array',
            items: {
              type: 'string',
              enum: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free'],
            },
          },
          spice_level: {
            type: 'integer',
            minimum: 0,
            maximum: 5,
            nullable: true,
          },
          prep_time: { type: 'integer', minimum: 0, nullable: true },
          calories: { type: 'integer', minimum: 0, nullable: true },
          display_order: { type: 'integer', default: 0 },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
        required: ['id', 'restaurant_id', 'name', 'price', 'category'],
      },
      BlogPost: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          restaurant_id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          content: { type: 'string' },
          excerpt: { type: 'string', nullable: true },
          featured_image: { type: 'string', format: 'uri', nullable: true },
          author: { type: 'string', nullable: true },
          tags: {
            type: 'array',
            items: { type: 'string' },
          },
          seo_title: { type: 'string', nullable: true },
          seo_description: { type: 'string', nullable: true },
          is_published: { type: 'boolean' },
          published_at: { type: 'string', format: 'date-time', nullable: true },
          reading_time: { type: 'integer', minimum: 1, nullable: true },
          view_count: { type: 'integer', minimum: 0, default: 0 },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
        required: ['id', 'restaurant_id', 'title', 'content'],
      },
      GalleryItem: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          restaurant_id: { type: 'string', format: 'uuid' },
          title: { type: 'string', nullable: true },
          description: { type: 'string', nullable: true },
          image_url: { type: 'string', format: 'uri' },
          alt_text: { type: 'string', nullable: true },
          category: { type: 'string', nullable: true },
          display_order: { type: 'integer', default: 0 },
          is_featured: { type: 'boolean', default: false },
          tags: {
            type: 'array',
            items: { type: 'string' },
          },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
        required: ['id', 'restaurant_id', 'image_url'],
      },
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            oneOf: [
              { type: 'object' },
              { type: 'array' },
              { type: 'null' },
            ],
          },
          message: { type: 'string', nullable: true },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'object', nullable: true },
            },
            nullable: true,
          },
          meta: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', format: 'date-time' },
              version: { type: 'string' },
              request_id: { type: 'string' },
              pagination: {
                type: 'object',
                properties: {
                  page: { type: 'integer', minimum: 1 },
                  limit: { type: 'integer', minimum: 1 },
                  total: { type: 'integer', minimum: 0 },
                  pages: { type: 'integer', minimum: 0 },
                  has_next: { type: 'boolean' },
                  has_prev: { type: 'boolean' },
                },
                nullable: true,
              },
            },
          },
        },
        required: ['success', 'data', 'meta'],
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', enum: [false] },
          data: { type: 'null' },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                enum: [
                  'UNAUTHORIZED',
                  'FORBIDDEN', 
                  'VALIDATION_ERROR',
                  'RESOURCE_NOT_FOUND',
                  'RATE_LIMITED',
                  'INTERNAL_ERROR',
                  'SERVICE_UNAVAILABLE'
                ],
              },
              message: { type: 'string' },
              details: { type: 'object', nullable: true },
            },
            required: ['code', 'message'],
          },
          meta: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', format: 'date-time' },
              version: { type: 'string' },
              request_id: { type: 'string' },
            },
          },
        },
        required: ['success', 'data', 'error', 'meta'],
      },
    },
    parameters: {
      RestaurantId: {
        name: 'restaurantId',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'Unique identifier of the restaurant',
      },
      Page: {
        name: 'page',
        in: 'query',
        required: false,
        schema: { type: 'integer', minimum: 1, default: 1 },
        description: 'Page number for pagination',
      },
      Limit: {
        name: 'limit',
        in: 'query',
        required: false,
        schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
        description: 'Number of items per page',
      },
      Category: {
        name: 'category',
        in: 'query',
        required: false,
        schema: { type: 'string' },
        description: 'Filter by category',
      },
    },
    responses: {
      Success: {
        description: 'Successful response',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ApiResponse' },
          },
        },
      },
      Unauthorized: {
        description: 'Authentication required',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              success: false,
              data: null,
              error: {
                code: 'UNAUTHORIZED',
                message: 'Valid API key required',
              },
              meta: {
                timestamp: '2024-01-15T10:30:00Z',
                version: 'v1',
                request_id: 'req_123456789',
              },
            },
          },
        },
      },
      Forbidden: {
        description: 'Permission denied',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
          },
        },
      },
      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
          },
        },
      },
      ValidationError: {
        description: 'Validation error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
          },
        },
      },
      RateLimit: {
        description: 'Rate limit exceeded',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
          },
        },
      },
      InternalError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
          },
        },
      },
    },
  },
  paths: {
    '/restaurants': {
      get: {
        summary: 'List restaurants',
        description: 'Retrieve a paginated list of restaurants',
        tags: ['Restaurants'],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          '200': {
            description: 'List of restaurants',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiResponse' },
                    {
                      properties: {
                        data: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Restaurant' },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/RateLimit' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/restaurants/{restaurantId}': {
      get: {
        summary: 'Get restaurant details',
        description: 'Retrieve detailed information about a specific restaurant',
        tags: ['Restaurants'],
        parameters: [
          { $ref: '#/components/parameters/RestaurantId' },
        ],
        responses: {
          '200': {
            description: 'Restaurant details',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiResponse' },
                    {
                      properties: {
                        data: { $ref: '#/components/schemas/Restaurant' },
                      },
                    },
                  ],
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimit' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/restaurants/{restaurantId}/menu': {
      get: {
        summary: 'Get restaurant menu',
        description: 'Retrieve the menu items for a specific restaurant',
        tags: ['Menu'],
        parameters: [
          { $ref: '#/components/parameters/RestaurantId' },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Category' },
          {
            name: 'available_only',
            in: 'query',
            required: false,
            schema: { type: 'boolean', default: false },
            description: 'Show only available items',
          },
        ],
        responses: {
          '200': {
            description: 'Restaurant menu items',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiResponse' },
                    {
                      properties: {
                        data: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/MenuItem' },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimit' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/restaurants/{restaurantId}/blogs': {
      get: {
        summary: 'Get restaurant blog posts',
        description: 'Retrieve blog posts for a specific restaurant',
        tags: ['Blog'],
        parameters: [
          { $ref: '#/components/parameters/RestaurantId' },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          {
            name: 'published_only',
            in: 'query',
            required: false,
            schema: { type: 'boolean', default: true },
            description: 'Show only published posts',
          },
          {
            name: 'tag',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Filter by tag',
          },
        ],
        responses: {
          '200': {
            description: 'Restaurant blog posts',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiResponse' },
                    {
                      properties: {
                        data: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/BlogPost' },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimit' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/restaurants/{restaurantId}/gallery': {
      get: {
        summary: 'Get restaurant gallery',
        description: 'Retrieve gallery images for a specific restaurant',
        tags: ['Gallery'],
        parameters: [
          { $ref: '#/components/parameters/RestaurantId' },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Category' },
          {
            name: 'featured_only',
            in: 'query',
            required: false,
            schema: { type: 'boolean', default: false },
            description: 'Show only featured images',
          },
        ],
        responses: {
          '200': {
            description: 'Restaurant gallery items',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiResponse' },
                    {
                      properties: {
                        data: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/GalleryItem' },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimit' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
  },
  tags: [
    {
      name: 'Restaurants',
      description: 'Restaurant information and management',
    },
    {
      name: 'Menu',
      description: 'Menu items and categories',
    },
    {
      name: 'Blog',
      description: 'Blog posts and articles',
    },
    {
      name: 'Gallery',
      description: 'Image gallery and media',
    },
  ],
};
