import { createClient as createSupabaseClient } from "@supabase/supabase-js"

// Get environment variables with fallback handling
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""

// Only validate if we're not in a build environment
const shouldValidate = typeof window !== "undefined" || process.env.NODE_ENV !== "production"

if (shouldValidate && !supabaseUrl) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable")
}

if (shouldValidate && !supabaseAnonKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable")
}

// Global singleton instances to prevent multiple client creation
let supabaseInstance: ReturnType<typeof createSupabaseClient> | null = null
let supabaseAdminInstance: ReturnType<typeof createSupabaseClient> | null = null

// Client for browser/client-side operations with strict singleton pattern
export const supabase = (() => {
  // Return null if environment variables are missing
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("Supabase client not initialized due to missing environment variables")
    return null
  }

  if (typeof window === "undefined") {
    // Server-side: create new instance each time
    return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
        debug: false,
      },
    })
  }

  // Client-side: use singleton
  if (!supabaseInstance) {
    console.log("Creating new Supabase client instance")
    supabaseInstance = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        debug: false,
        storageKey: "supabase.auth.token",
      },
      global: {
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      },
    })
  }
  return supabaseInstance
})()

// Admin client for server-side operations (only if service key is available)
export const supabaseAdmin = (() => {
  if (!supabaseServiceKey) return null

  if (typeof window !== "undefined") {
    // Don't create admin client on client-side
    return null
  }

  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createSupabaseClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        debug: false,
      },
    })
  }
  return supabaseAdminInstance
})()

// Create client function that returns the singleton instance
export const createClient = () => {
  return supabase
}

export async function getUserById(userId: string) {
  try {
    if (process.env.NODE_ENV === "development") {
      console.log("Fetching user data for ID:", userId)
    }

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

    if (data && process.env.NODE_ENV === "development") {
      console.log("User data fetched successfully")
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
  try {
    if (process.env.NODE_ENV === "development") {
      console.log("Creating user record:", userData.email)
    }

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

    if (process.env.NODE_ENV === "development") {
      console.log("User record created successfully")
    }
    return { data, error: null }
  } catch (error) {
    console.error("Exception in createUserRecord:", error)
    return { data: null, error }
  }
}

export async function completeRestaurantSetup(userId: string, restaurantData: any) {
  try {
    if (process.env.NODE_ENV === "development") {
      console.log("Completing restaurant setup for user:", userId)
    }

    // Generate a simple subdomain from restaurant name
    const subdomain =
      restaurantData.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .substring(0, 50) +
      "-" +
      Math.random().toString(36).substring(2, 8)

    // Create restaurant - set is_active to false initially to avoid constraint issues
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .insert([
        {
          name: restaurantData.name,
          email: restaurantData.email,
          phone: restaurantData.phone,
          address: restaurantData.address,
          city: restaurantData.city,
          postal_code: restaurantData.postal_code,
          country: restaurantData.country,
          subdomain: subdomain,
          is_active: false, // Set to false initially
          subscription_plan: "free",
          subscription_status: "active",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (restaurantError) {
      console.error("Error creating restaurant:", restaurantError)
      return { success: false, error: restaurantError.message }
    }

    // Now update to set is_active to true (after subdomain is set)
    const { error: activateError } = await supabase
      .from("restaurants")
      .update({
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id)

    if (activateError) {
      console.error("Error activating restaurant:", activateError)
      return { success: false, error: activateError.message }
    }

    // Update user record
    const { error: userError } = await supabase
      .from("users")
      .update({
        setup_completed: true,
        restaurant_id: restaurant.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)

    if (userError) {
      console.error("Error updating user:", userError)
      return { success: false, error: userError.message }
    }

    if (process.env.NODE_ENV === "development") {
      console.log("Restaurant setup completed successfully")
    }
    return { success: true, restaurant: { ...restaurant, is_active: true } }
  } catch (error) {
    console.error("Exception in completeRestaurantSetup:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey)
}
