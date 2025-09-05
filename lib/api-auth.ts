// API Key Management System
import { createClient } from "@supabase/supabase-js"
import { NextRequest } from "next/server"
import crypto from "crypto"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export interface ApiKey {
  id: string
  key: string
  name: string
  restaurant_id: string
  permissions: string[]
  rate_limit: number
  is_active: boolean
  created_at: string
  last_used_at?: string
  expires_at?: string
}

export interface ApiUsage {
  api_key_id: string
  endpoint: string
  method: string
  requests_count: number
  date: string
}

// API Key validation and permissions
export class ApiKeyManager {
  static async validateApiKey(apiKey: string): Promise<{
    valid: boolean
    key?: ApiKey
    error?: string
  }> {
    try {
      if (!apiKey) {
        return { valid: false, error: 'API key is required' }
      }

      // Hash the API key for database lookup
      const hashedKey = this.hashApiKey(apiKey)
      
      const { data: key, error } = await supabaseAdmin
        .from('api_keys')
        .select('*')
        .eq('key_hash', hashedKey)
        .eq('is_active', true)
        .single()

      if (error || !key) {
        return { valid: false, error: 'Invalid API key' }
      }

      // Check expiration
      if (key.expires_at && new Date(key.expires_at) < new Date()) {
        return { valid: false, error: 'API key has expired' }
      }

      // Update last used timestamp
      await supabaseAdmin
        .from('api_keys')
        .update({ last_used_at: new Date().toISOString() })
        .eq('id', key.id)

      return { valid: true, key }
    } catch (error) {
      console.error('API key validation error:', error)
      return { valid: false, error: 'Internal error validating API key' }
    }
  }

  static async checkPermission(apiKey: ApiKey, permission: string): Promise<boolean> {
    return apiKey.permissions.includes(permission) || apiKey.permissions.includes('*')
  }

  static async checkRateLimit(apiKey: ApiKey): Promise<{
    allowed: boolean
    remaining: number
    resetTime: number
  }> {
    try {
      const now = new Date()
      const windowStart = new Date(now.getTime() - 60 * 60 * 1000) // 1 hour window

      const { data: usage, error } = await supabaseAdmin
        .from('api_usage')
        .select('requests_count')
        .eq('api_key_id', apiKey.id)
        .gte('created_at', windowStart.toISOString())
        .single()

      const currentUsage = usage?.requests_count || 0
      const remaining = Math.max(0, apiKey.rate_limit - currentUsage)
      const resetTime = Math.floor((windowStart.getTime() + 60 * 60 * 1000) / 1000)

      return {
        allowed: remaining > 0,
        remaining,
        resetTime
      }
    } catch (error) {
      console.error('Rate limit check error:', error)
      return { allowed: true, remaining: apiKey.rate_limit, resetTime: 0 }
    }
  }

  static async recordUsage(apiKey: ApiKey, endpoint: string, method: string): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0]
      
      await supabaseAdmin
        .from('api_usage')
        .upsert({
          api_key_id: apiKey.id,
          endpoint,
          method,
          date: today,
          requests_count: 1
        }, {
          onConflict: 'api_key_id,endpoint,method,date',
          ignoreDuplicates: false
        })
    } catch (error) {
      console.error('Usage recording error:', error)
    }
  }

  static generateApiKey(): string {
    const prefix = 'vd_' // vduce prefix
    const randomBytes = crypto.randomBytes(32).toString('hex')
    return `${prefix}${randomBytes}`
  }

  static hashApiKey(apiKey: string): string {
    return crypto.createHash('sha256').update(apiKey).digest('hex')
  }

  static async createApiKey(data: {
    name: string
    restaurant_id: string
    permissions: string[]
    rate_limit?: number
    expires_at?: string
  }): Promise<{ apiKey: string; id: string }> {
    const apiKey = this.generateApiKey()
    const hashedKey = this.hashApiKey(apiKey)

    const { data: created, error } = await supabaseAdmin
      .from('api_keys')
      .insert({
        key_hash: hashedKey,
        name: data.name,
        restaurant_id: data.restaurant_id,
        permissions: data.permissions,
        rate_limit: data.rate_limit || 1000, // Default 1000 requests per hour
        expires_at: data.expires_at,
        is_active: true
      })
      .select('id')
      .single()

    if (error) {
      throw new Error(`Failed to create API key: ${error.message}`)
    }

    return { apiKey, id: created.id }
  }
}

// Middleware for API key authentication
export async function authenticateApiKey(request: NextRequest): Promise<{
  authenticated: boolean
  apiKey?: ApiKey
  error?: string
  rateLimitHeaders?: Record<string, string>
}> {
  const apiKeyHeader = request.headers.get('X-API-Key')
  
  if (!apiKeyHeader) {
    return { authenticated: false, error: 'Missing X-API-Key header' }
  }

  const validation = await ApiKeyManager.validateApiKey(apiKeyHeader)
  if (!validation.valid || !validation.key) {
    return { authenticated: false, error: validation.error }
  }

  const rateLimit = await ApiKeyManager.checkRateLimit(validation.key)
  if (!rateLimit.allowed) {
    return { 
      authenticated: false, 
      error: 'Rate limit exceeded',
      rateLimitHeaders: {
        'X-RateLimit-Limit': validation.key.rate_limit.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': rateLimit.resetTime.toString(),
      }
    }
  }

  // Record usage
  const url = new URL(request.url)
  await ApiKeyManager.recordUsage(
    validation.key,
    url.pathname,
    request.method
  )

  return {
    authenticated: true,
    apiKey: validation.key,
    rateLimitHeaders: {
      'X-RateLimit-Limit': validation.key.rate_limit.toString(),
      'X-RateLimit-Remaining': rateLimit.remaining.toString(),
      'X-RateLimit-Reset': rateLimit.resetTime.toString(),
    }
  }
}

// Permission constants
export const API_PERMISSIONS = {
  // Read permissions
  READ_RESTAURANT: 'restaurant:read',
  READ_MENU: 'menu:read',
  READ_BLOGS: 'blogs:read',
  READ_GALLERY: 'gallery:read',
  READ_ORDERS: 'orders:read',
  
  // Write permissions
  WRITE_MENU: 'menu:write',
  WRITE_BLOGS: 'blogs:write',
  WRITE_GALLERY: 'gallery:write',
  WRITE_ORDERS: 'orders:write',
  
  // Admin permissions
  ADMIN_RESTAURANT: 'restaurant:admin',
  ADMIN_STAFF: 'staff:admin',
  
  // All permissions
  ALL: '*'
} as const
