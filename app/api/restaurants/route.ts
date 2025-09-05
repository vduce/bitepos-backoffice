import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    console.log("=== Restaurants API GET ===")

    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("Authentication failed:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("Authenticated user:", user.id, user.email)

    // Try multiple methods to find restaurants for this user
    let restaurants = []

    // Method 1: Try to find by user_id (if column exists)
    try {
      const { data: restaurantsByUserId, error: userIdError } = await supabase
        .from("restaurants")
        .select("*")
        .eq("user_id", user.id)

      if (!userIdError && restaurantsByUserId && restaurantsByUserId.length > 0) {
        restaurants = restaurantsByUserId
        console.log("Found restaurants by user_id:", restaurants.length)
      }
    } catch (error) {
      console.log("user_id column might not exist, trying other methods")
    }

    // Method 2: If no restaurants found, try by email
    if (restaurants.length === 0) {
      const { data: restaurantsByEmail, error: emailError } = await supabase
        .from("restaurants")
        .select("*")
        .eq("email", user.email)

      if (!emailError && restaurantsByEmail && restaurantsByEmail.length > 0) {
        restaurants = restaurantsByEmail
        console.log("Found restaurants by email:", restaurants.length)
      }
    }

    // Method 3: Try to find via users table restaurant_id
    if (restaurants.length === 0) {
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("restaurant_id")
        .eq("id", user.id)
        .single()

      if (!userError && userData?.restaurant_id) {
        const { data: restaurantById, error: restaurantError } = await supabase
          .from("restaurants")
          .select("*")
          .eq("id", userData.restaurant_id)

        if (!restaurantError && restaurantById && restaurantById.length > 0) {
          restaurants = restaurantById
          console.log("Found restaurants by users.restaurant_id:", restaurants.length)
        }
      }
    }

    // Method 4: Try to find via users table by email
    if (restaurants.length === 0) {
      const { data: userByEmail, error: userEmailError } = await supabase
        .from("users")
        .select("restaurant_id")
        .eq("email", user.email)
        .single()

      if (!userEmailError && userByEmail?.restaurant_id) {
        const { data: restaurantById, error: restaurantError } = await supabase
          .from("restaurants")
          .select("*")
          .eq("id", userByEmail.restaurant_id)

        if (!restaurantError && restaurantById && restaurantById.length > 0) {
          restaurants = restaurantById
          console.log("Found restaurants by users email lookup:", restaurants.length)
        }
      }
    }

    console.log("Final restaurants found:", restaurants.length)

    return NextResponse.json({
      restaurants: restaurants || [],
      message: "Restaurants fetched successfully",
    })
  } catch (error) {
    console.error("Restaurants API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
