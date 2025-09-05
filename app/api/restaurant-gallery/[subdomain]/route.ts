import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: Promise<{ subdomain: string }> }) {
  try {
    const supabase = createClient()
    const { subdomain } = await params

    console.log("Fetching gallery for subdomain:", subdomain)

    // First, get the restaurant by subdomain
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, name, subdomain")
      .eq("subdomain", subdomain)
      .single()

    if (restaurantError) {
      console.error("Restaurant error:", restaurantError)
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    // Fetch all gallery categories (global)
    const { data: categories, error: categoriesError } = await supabase
      .from("gallery_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order")

    if (categoriesError) {
      console.error("Categories error:", categoriesError)
      // Continue without categories if there's an error
    }

    // Fetch gallery images for this restaurant
    const { data: images, error: imagesError } = await supabase
      .from("gallery_images")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true)
      .order("display_order")

    if (imagesError) {
      console.error("Images error:", imagesError)
      // Continue without images if there's an error
    }

    return NextResponse.json({
      success: true,
      restaurant,
      categories: categories || [],
      images: images || [],
    })
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
