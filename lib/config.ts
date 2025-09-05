// Configuration management with proper client/server separation
// Ensures environment variables are only accessed where appropriate

/**
 * Client-safe configuration - only includes NEXT_PUBLIC_ variables
 */
export function getClientConfig() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    isDevelopment: typeof window !== "undefined" ? window.location.hostname === "localhost" : false,
  }
}

/**
 * Server-only configuration - includes sensitive variables
 * WARNING: Never import this on the client side
 */
export function getServerConfig() {
  // Runtime check to prevent client-side access
  if (typeof window !== "undefined") {
    console.warn("Server config accessed on client side - this should not happen")
    return {}
  }

  return {
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
    nodeEnv: process.env.NODE_ENV || "development",
    ...getClientConfig(), // Include client config for server use
  }
}

/**
 * Safe environment detection that works on both client and server
 */
export function isDevelopment(): boolean {
  try {
    // Client-side check
    if (typeof window !== "undefined") {
      return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    }
    // Server-side check
    return process.env.NODE_ENV === "development"
  } catch {
    return false
  }
}

/**
 * Safe logging that respects environment
 */
export function safeLog(...args: any[]) {
  if (isDevelopment()) {
    console.log(...args)
  }
}
