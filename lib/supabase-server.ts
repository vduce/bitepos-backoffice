import { createClient } from "@supabase/supabase-js"
import { getServerConfig } from "./config"

// Runtime check to prevent client-side import
if (typeof window !== "undefined") {
  throw new Error("supabase-server should only be imported on the server side")
}

// Get server configuration
const serverConfig = getServerConfig()

// Singleton instances to prevent multiple client creation
let supabaseAdminInstance: ReturnType<typeof createClient> | null = null
let supabaseServerInstance: ReturnType<typeof createClient> | null = null

// Create Supabase client with service role key for server-side operations (singleton)
export const supabaseAdmin = (() => {
  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(serverConfig.supabaseUrl, serverConfig.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        debug: false,
      },
    })
  }
  return supabaseAdminInstance
})()

// Regular server client for user operations (singleton)
export const supabase = (() => {
  if (!supabaseServerInstance) {
    supabaseServerInstance = createClient(serverConfig.supabaseUrl, serverConfig.supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        debug: false,
      },
    })
  }
  return supabaseServerInstance
})()

export default supabaseAdmin

// Server-side functions that require admin privileges
export async function completeRestaurantSetup(userId: string, restaurantData: any) {
  try {
    console.log("Completing restaurant setup for user:", userId)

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
    const { data: restaurant, error: restaurantError } = await supabaseAdmin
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
    const { error: activateError } = await supabaseAdmin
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
    const { error: userError } = await supabaseAdmin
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

    console.log("Restaurant setup completed successfully")
    return { success: true, restaurant: { ...restaurant, is_active: true } }
  } catch (error) {
    console.error("Exception in completeRestaurantSetup:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}
