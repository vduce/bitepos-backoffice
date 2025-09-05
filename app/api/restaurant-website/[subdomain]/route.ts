import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: Promise<{ subdomain: string }> }) {
  try {
    const { subdomain: subdomainParam } = await params
    const subdomain = subdomainParam.toLowerCase()

    console.log("Fetching restaurant data for subdomain:", subdomain)

    // First, let's try to find the restaurant
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("*")
      .eq("subdomain", subdomain)
      .single()

    if (restaurantError) {
      console.error("Restaurant query error:", restaurantError)
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    if (!restaurant) {
      console.log("No restaurant found for subdomain:", subdomain)
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    console.log("Found restaurant:", restaurant.name)

    // Fetch menu categories and items
    const { data: menuCategories, error: menuError } = await supabase
      .from("menu_categories")
      .select(`
        *,
        menu_items (*)
      `)
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true)
      .order("display_order")

    if (menuError) {
      console.error("Menu query error:", menuError)
    }

    // Get all menu items for featured dishes
    const allMenuItems = menuCategories?.flatMap((category) => category.menu_items || []) || []

    // Return restaurant data with menu - note the structure change
    const restaurantData = {
      ...restaurant,
      menu_categories: menuCategories || [],
      menu_items: allMenuItems,
      gallery_images: [], // We'll add this later
    }

    return NextResponse.json(restaurantData)
  } catch (error) {
    console.error("Error in restaurant-website API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
