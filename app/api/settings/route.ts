import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      console.error("Auth error:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get restaurant data for the authenticated user
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (restaurantError) {
      console.error("Restaurant query error:", restaurantError)
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    return NextResponse.json(restaurant)
  } catch (error) {
    console.error("Error in settings GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      console.error("Auth error:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    console.log("Updating restaurant settings:", body)

    // Update restaurant settings
    const { data: restaurant, error: updateError } = await supabase
      .from("restaurants")
      .update({
        name: body.name,
        description: body.description,
        address: body.address,
        city: body.city,
        postal_code: body.postal_code,
        phone: body.phone,
        email: body.email,
        website: body.website,
        cuisine_type: body.cuisine_type,
        business_hours: body.business_hours,
        social_media: body.social_media, // Changed from social_media_settings to social_media
        logo_url: body.logo_url,
        cover_image_url: body.cover_image_url,
      })
      .eq("user_id", user.id)
      .select()
      .single()

    if (updateError) {
      console.error("Update error:", updateError)
      return NextResponse.json({ error: "Failed to update restaurant" }, { status: 500 })
    }

    console.log("Restaurant updated successfully:", restaurant)
    return NextResponse.json(restaurant)
  } catch (error) {
    console.error("Error in settings PUT:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
