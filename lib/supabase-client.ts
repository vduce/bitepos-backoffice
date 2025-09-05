import { createClient as createSupabaseClient } from "@supabase/supabase-js"

// Get environment variables with fallback handling
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

// Only validate if we're not in a build environment
const shouldValidate = typeof window !== "undefined" || process.env.NODE_ENV !== "production"

if (shouldValidate && !supabaseUrl) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable")
}

if (shouldValidate && !supabaseAnonKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable")
}

// Global singleton instance to prevent multiple client creation
let globalSupabaseClient: ReturnType<typeof createSupabaseClient> | null = null

// Create Supabase client with singleton pattern
function getSupabaseClient() {
  // Return null if environment variables are missing
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("Supabase client not initialized due to missing environment variables")
    return null
  }

  if (!globalSupabaseClient) {
    console.log("Creating new Supabase client instance")
    globalSupabaseClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: "supabase.auth.token",
        debug: false,
      },
    })
  }
  return globalSupabaseClient
}

// Export the singleton client
export const supabase = getSupabaseClient()

// Create client function that returns the singleton instance
export const createClient = () => {
  return supabase
}

export async function getUserById(userId: string) {
  if (!supabase) {
    console.error("Supabase client not available")
    return { data: null, error: new Error("Supabase client not available") }
  }

  try {
    console.log("Fetching user data for ID:", userId)

    const { data, error } = await supabase
      .from("users")
      .select(`
        *,
        restaurants (
          id,
          name,
          subscription_plan,
          subscription_status,
          subscription_expires_at
        )
      `)
      .eq("id", userId)
      .single()

    if (error) {
      console.error("Error fetching user:", error)
      return { data: null, error }
    }

    if (data) {
      console.log("User data fetched:", {
        id: data.id,
        email: data.email,
        setup_completed: data.setup_completed,
        restaurant_id: data.restaurant_id,
        has_restaurant: !!data.restaurants,
      })
    }

    return { data, error: null }
  } catch (error) {
    console.error("Exception in getUserById:", error)
    return { data: null, error }
  }
}

export async function createUserRecord(userData: {
  id: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string
}) {
  if (!supabase) {
    console.error("Supabase client not available")
    return { data: null, error: new Error("Supabase client not available") }
  }

  try {
    console.log("Creating user record:", userData)

    const { data, error } = await supabase.from("users").insert([
      {
        id: userData.id,
        email: userData.email,
        first_name: userData.first_name || "",
        last_name: userData.last_name || "",
        phone: userData.phone || "",
        role: "restaurant_owner",
        is_active: true,
        email_verified: false,
        setup_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ])

    if (error) {
      console.error("Error creating user record:", error)
      return { data: null, error }
    }

    console.log("User record created successfully")
    return { data, error: null }
  } catch (error) {
    console.error("Exception in createUserRecord:", error)
    return { data: null, error }
  }
}

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey)
}

// Export the singleton client as default for convenience
export default supabase
