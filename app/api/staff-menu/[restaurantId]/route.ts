import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  try {
    console.log("=== Staff Menu API Called ===")

    // Await params in Next.js 15+
    const { restaurantId } = await params

    console.log("Restaurant ID:", restaurantId)

    if (!restaurantId) {
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant ID is required",
        },
        { status: 400 },
      )
    }

    // Use your existing Supabase configuration
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    console.log("Using existing Supabase config:")
    console.log("- URL:", !!supabaseUrl)
    console.log("- Anon Key:", !!supabaseAnonKey)

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Supabase configuration missing",
          debug: {
            hasUrl: !!supabaseUrl,
            hasAnonKey: !!supabaseAnonKey,
          },
        },
        { status: 500 },
      )
    }

    // Create client with your existing keys
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    console.log("Supabase client created with existing keys")

    // Fetch restaurant
    console.log("Fetching restaurant...")
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", restaurantId)
      .single()

    if (restaurantError) {
      console.error("Restaurant query error:", restaurantError)

      // Try to fetch all restaurants to debug
      const { data: allRestaurants, error: allError } = await supabase.from("restaurants").select("id, name").limit(5)

      return NextResponse.json(
        {
          success: false,
          error: "Restaurant not found",
          details: restaurantError.message,
          restaurantId: restaurantId,
          debug: {
            allRestaurantsError: allError?.message,
            sampleRestaurants: allRestaurants?.map((r) => ({ id: r.id, name: r.name })) || [],
            queryError: restaurantError,
          },
        },
        { status: 404 },
      )
    }

    if (!restaurant) {
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant not found - no data returned",
          restaurantId: restaurantId,
        },
        { status: 404 },
      )
    }

    console.log("Restaurant found:", restaurant.name)

    // Fetch categories
    console.log("Fetching categories...")
    const { data: categories, error: categoriesError } = await supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("display_order")

    console.log("Categories result:", { count: categories?.length || 0, error: categoriesError?.message })

    // Fetch menu items
    console.log("Fetching menu items...")
    const { data: menuItems, error: itemsError } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("name")

    console.log("Menu items result:", { count: menuItems?.length || 0, error: itemsError?.message })

    const response = {
      success: true,
      data: {
        restaurant,
        categories: categories || [],
        menuItems: menuItems || [],
      },
      debug: {
        restaurantId,
        restaurantName: restaurant.name,
        categoriesCount: categories?.length || 0,
        menuItemsCount: menuItems?.length || 0,
        categoriesError: categoriesError?.message,
        itemsError: itemsError?.message,
      },
    }

    console.log("API Response prepared successfully")
    return NextResponse.json(response)
  } catch (error: any) {
    console.error("=== API Error ===", error)

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
        stack: error?.stack,
        type: typeof error,
      },
      { status: 500 },
    )
  }
}
