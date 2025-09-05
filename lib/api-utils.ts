// API Response Utilities and Standardization
// API utilities for consistent responses and error handling
import { NextResponse } from 'next/server'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  meta: {
    version: string
    timestamp: string
    request_id?: string
    pagination?: {
      page: number
      limit: number
      total: number
      total_pages: number
    }
    cache?: {
      cached: boolean
      cache_key?: string
      expires_at?: string
    }
  }
  errors?: ApiError[]
}

export interface ApiError {
  code: string
  message: string
  field?: string
  details?: any
}

export interface PaginationParams {
  page?: number
  limit?: number
  offset?: number
}

export interface CacheOptions {
  ttl?: number
  key?: string
  tags?: string[]
}

// Standard API response builder
export class ApiResponseBuilder {
  static success<T>(
    data: T,
    meta: Partial<ApiResponse['meta']> = {}
  ): ApiResponse<T> {
    return {
      success: true,
      data,
      meta: {
        version: '1.0',
        timestamp: new Date().toISOString(),
        request_id: generateRequestId(),
        ...meta
      }
    }
  }

  static error(
    errors: ApiError | ApiError[],
    meta: Partial<ApiResponse['meta']> = {}
  ): ApiResponse {
    const errorArray = Array.isArray(errors) ? errors : [errors]
    
    return {
      success: false,
      errors: errorArray,
      meta: {
        version: '1.0',
        timestamp: new Date().toISOString(),
        request_id: generateRequestId(),
        ...meta
      }
    }
  }

  static errorResponse(code: keyof typeof API_ERROR_CODES, message: string, statusCode: number = 500): NextResponse {
    const response = this.error({
      code: API_ERROR_CODES[code],
      message
    })
    
    return NextResponse.json(response, { 
      status: statusCode,
      headers: CORS_HEADERS
    })
  }

  static unauthorized(message: string = 'Authentication required'): NextResponse {
    return this.errorResponse('UNAUTHORIZED', message, 401)
  }

  static forbidden(message: string = 'Access denied'): NextResponse {
    return this.errorResponse('FORBIDDEN', message, 403)
  }

  static notFound(message: string = 'Resource not found'): NextResponse {
    return this.errorResponse('RESOURCE_NOT_FOUND', message, 404)
  }

  static validation(message: string = 'Validation failed'): NextResponse {
    return this.errorResponse('VALIDATION_ERROR', message, 400)
  }

  static rateLimit(message: string = 'Rate limit exceeded'): NextResponse {
    return this.errorResponse('RATE_LIMIT_EXCEEDED', message, 429)
  }

  static internal(message: string = 'Internal server error'): NextResponse {
    return this.errorResponse('INTERNAL_ERROR', message, 500)
  }

  static paginated<T>(
    data: T[],
    pagination: {
      page: number
      limit: number
      total: number
    },
    meta: Partial<ApiResponse['meta']> = {}
  ): ApiResponse<T[]> {
    return {
      success: true,
      data,
      meta: {
        version: '1.0',
        timestamp: new Date().toISOString(),
        request_id: generateRequestId(),
        pagination: {
          ...pagination,
          total_pages: Math.ceil(pagination.total / pagination.limit)
        },
        ...meta
      }
    }
  }
}

// Error codes for consistent error handling
export const API_ERROR_CODES = {
  // Authentication
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  
  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT: 'INVALID_FORMAT',
  
  // Resources
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESTAURANT_NOT_FOUND: 'RESTAURANT_NOT_FOUND',
  MENU_NOT_FOUND: 'MENU_NOT_FOUND',
  BLOG_NOT_FOUND: 'BLOG_NOT_FOUND',
  
  // Operations
  CREATE_FAILED: 'CREATE_FAILED',
  UPDATE_FAILED: 'UPDATE_FAILED',
  DELETE_FAILED: 'DELETE_FAILED',
  
  // System
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED'
} as const

// Request ID generator
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

// Pagination utilities
export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')))
  const offset = (page - 1) * limit

  return { page, limit, offset }
}

// Cache utilities
export function generateCacheKey(prefix: string, params: Record<string, any>): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}:${params[key]}`)
    .join('|')
  
  return `${prefix}:${Buffer.from(sortedParams).toString('base64')}`
}

// CORS headers for external API consumption
export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Access-Control-Max-Age': '86400',
}

// Rate limiting headers
export function getRateLimitHeaders(
  limit: number,
  remaining: number,
  resetTime: number
): Record<string, string> {
  return {
    'X-RateLimit-Limit': limit.toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': resetTime.toString(),
  }
}
