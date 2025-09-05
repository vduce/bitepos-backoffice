import { type NextRequest, NextResponse } from "next/server"
import { supabase, supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: Promise<{ subdomain: string }> }) {
  try {
    // Use admin client if available, otherwise fall back to regular client
    const client = supabaseAdmin || supabase
    
    // Check if Supabase client is available
    if (!client) {
      console.error("Supabase client not available")
      return NextResponse.json(
        {
          success: false,
          error: "Database connection not available",
        },
        { status: 500 },
      )
    }

    const { subdomain } = await params
    console.log("Fetching menu for subdomain:", subdomain)

    // Validate subdomain
    if (!subdomain) {
      console.error("No subdomain provided")
      return NextResponse.json(
        {
          success: false,
          error: "Subdomain is required",
        },
        { status: 400 },
      )
    }

    // First, find the restaurant by subdomain
    const { data: restaurant, error: restaurantError } = await client
      .from("restaurants")
      .select("*")
      .eq("subdomain", subdomain)
      .eq("is_active", true)
      .single()

    if (restaurantError) {
      console.error("Error fetching restaurant by subdomain:", restaurantError)
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant not found",
          details: restaurantError.message,
        },
        { status: 404 },
      )
    }

    console.log("Restaurant found by subdomain:", restaurant.name, "ID:", restaurant.id)

    // Fetch menu categories with their items directly
    const { data: categories, error: categoriesError } = await client
      .from("menu_categories")
      .select(`
        *,
        menu_items (*)
      `)
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true)
      .order("display_order")

    if (categoriesError) {
      console.error("Error fetching categories:", categoriesError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch menu categories",
          details: categoriesError.message,
        },
        { status: 500 },
      )
    }

    // Process the data to match the expected format
    const menuItems: any[] = []
    const processedCategories = categories.map((category) => {
      const categoryItems = category.menu_items || []
      
      // Filter available items and add to the main items array
      const availableItems = categoryItems.filter((item: any) => item.is_available)
      menuItems.push(...availableItems)
      
      return {
        ...category,
        items: availableItems.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
      }
    })

    // Get featured items
    const featuredItems = menuItems.filter((item) => item.is_featured)

    // Calculate stats
    const stats = {
      totalCategories: categories.length,
      activeCategories: processedCategories.length,
      totalItems: menuItems.length,
      availableItems: menuItems.length,
      featuredItems: featuredItems.length,
    }

    console.log("Menu data fetched successfully:", stats)

    return NextResponse.json({
      success: true,
      restaurant: restaurant,
      categories: processedCategories,
      menuItems: menuItems,
      featuredItems: featuredItems,
      data: processedCategories, // For backward compatibility
      stats: stats,
    })
  } catch (error) {
    console.error("Unexpected error in restaurant menu API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
