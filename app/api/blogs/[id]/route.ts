import { createClient } from "@supabase/supabase-js"
import { type NextRequest, NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    console.log("=== Blog GET API ===")

    const { id: blogId } = await params

    console.log("Fetching blog:", blogId)

    // Fetch blog by ID
    const { data: blog, error } = await supabaseAdmin.from("blogs").select("*").eq("id", blogId).single()

    if (error) {
      console.error("Error fetching blog:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 })
    }

    console.log("Blog fetched successfully:", blog.id)

    return NextResponse.json({
      blog,
      message: "Blog fetched successfully",
    })
  } catch (error) {
    console.error("Blog GET API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    console.log("=== Blog PUT API ===")

    const { id: blogId } = await params

    // Check authentication
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.error("Missing or invalid Authorization header")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      console.error("Authentication failed:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    console.log("Update blog data:", body)

    const {
      title,
      content,
      excerpt,
      status,
      featured_image_url,
      meta_title,
      meta_description,
      tags,
      author_name,
      reading_time,
      is_featured,
      publish_date,
    } = body

    // Calculate reading time if not provided
    let calculatedReadingTime = reading_time
    if (!calculatedReadingTime && content) {
      const wordCount = content.split(/\s+/).length
      calculatedReadingTime = Math.max(1, Math.ceil(wordCount / 200))
    }

    // Prepare update data
    const updateData: any = {}
    if (title !== undefined) updateData.title = title.trim()
    if (content !== undefined) updateData.content = content.trim()
    if (excerpt !== undefined) updateData.excerpt = excerpt?.trim() || null
    if (status !== undefined) updateData.status = status
    if (featured_image_url !== undefined) updateData.featured_image_url = featured_image_url || null
    if (meta_title !== undefined) updateData.meta_title = meta_title?.trim() || null
    if (meta_description !== undefined) updateData.meta_description = meta_description?.trim() || null
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : []
    if (author_name !== undefined) updateData.author_name = author_name?.trim() || null
    if (calculatedReadingTime !== undefined) updateData.reading_time = calculatedReadingTime
    if (is_featured !== undefined) updateData.is_featured = is_featured

    // Handle published_at
    if (status === "published") {
      updateData.published_at = publish_date || new Date().toISOString()
    } else if (status === "draft") {
      updateData.published_at = null
    }

    updateData.updated_at = new Date().toISOString()

    console.log("Updating blog with data:", updateData)

    // Update blog
    const { data: blog, error: updateError } = await supabaseAdmin
      .from("blogs")
      .update(updateData)
      .eq("id", blogId)
      .select()
      .single()

    if (updateError) {
      console.error("Error updating blog:", updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    console.log("Blog updated successfully:", blog.id)

    return NextResponse.json({
      blog,
      message: "Blog updated successfully",
    })
  } catch (error) {
    console.error("Blog PUT API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    console.log("=== Blog DELETE API ===")

    const { id: blogId } = await params

    // Check authentication
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.error("Missing or invalid Authorization header")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      console.error("Authentication failed:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("Deleting blog:", blogId)

    // Delete blog
    const { error: deleteError } = await supabaseAdmin.from("blogs").delete().eq("id", blogId)

    if (deleteError) {
      console.error("Error deleting blog:", deleteError)
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    console.log("Blog deleted successfully:", blogId)

    return NextResponse.json({
      message: "Blog deleted successfully",
    })
  } catch (error) {
    console.error("Blog DELETE API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
