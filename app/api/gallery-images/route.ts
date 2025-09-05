import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get("restaurantId")

    if (!restaurantId) {
      return NextResponse.json({ error: "Restaurant ID is required" }, { status: 400 })
    }

    const { data: images, error } = await supabase
      .from("gallery_images")
      .select(`
        *,
        gallery_categories (
          id,
          name,
          name_de
        )
      `)
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true)
      .order("display_order", { ascending: true })

    if (error) {
      console.error("Error fetching gallery images:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, images })
  } catch (error) {
    console.error("Gallery images API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      restaurantId,
      categoryId,
      title,
      titleDe,
      description,
      descriptionDe,
      imageUrl,
      altText,
      altTextDe,
      displayOrder,
    } = body

    if (!restaurantId || !categoryId || !title || !imageUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("gallery_images")
      .insert({
        restaurant_id: restaurantId,
        category_id: categoryId,
        title,
        title_de: titleDe,
        description,
        description_de: descriptionDe,
        image_url: imageUrl,
        alt_text: altText || title,
        alt_text_de: altTextDe || titleDe,
        display_order: displayOrder || 0,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating gallery image:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, image: data })
  } catch (error) {
    console.error("Gallery images POST error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
