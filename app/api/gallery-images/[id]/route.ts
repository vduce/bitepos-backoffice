import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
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
    const { categoryId, title, titleDe, description, descriptionDe, imageUrl, altText, altTextDe, displayOrder } = body

    const { data, error } = await supabase
      .from("gallery_images")
      .update({
        category_id: categoryId,
        title,
        title_de: titleDe,
        description,
        description_de: descriptionDe,
        image_url: imageUrl,
        alt_text: altText,
        alt_text_de: altTextDe,
        display_order: displayOrder,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Error updating gallery image:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, image: data })
  } catch (error) {
    console.error("Gallery image update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get image data first to delete from storage
    const { data: imageData, error: fetchError } = await supabase
      .from("gallery_images")
      .select("image_url")
      .eq("id", id)
      .single()

    if (fetchError) {
      console.error("Error fetching image data:", fetchError)
      return NextResponse.json({ error: "Image not found" }, { status: 404 })
    }

    // Delete from database
    const { error: deleteError } = await supabase.from("gallery_images").delete().eq("id", id)

    if (deleteError) {
      console.error("Error deleting gallery image:", deleteError)
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // Try to delete from storage (optional, don't fail if this fails)
    if (imageData.image_url) {
      try {
        const fileName = imageData.image_url.split("/").pop()
        if (fileName) {
          await supabase.storage.from("gallery-images").remove([fileName])
        }
      } catch (storageError) {
        console.warn("Failed to delete from storage:", storageError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Gallery image delete error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
