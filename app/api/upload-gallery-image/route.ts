import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("Gallery image upload API called")

    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    console.log("Auth check - User:", user?.id, "Error:", authError)

    if (authError || !user) {
      console.error("Authentication failed:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const restaurantId = formData.get("restaurantId") as string

    console.log("Form data - File:", file?.name, "Restaurant ID:", restaurantId)

    if (!file || !restaurantId) {
      console.error("Missing file or restaurant ID")
      return NextResponse.json({ error: "File and restaurant ID are required" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      console.error("Invalid file type:", file.type)
      return NextResponse.json({ error: "Only JPEG, PNG, and WebP images are allowed" }, { status: 400 })
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      console.error("File too large:", file.size)
      return NextResponse.json({ error: "File size must be less than 5MB" }, { status: 400 })
    }

    // Generate unique filename
    const fileExt = file.name.split(".").pop()
    const fileName = `${restaurantId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`

    console.log("Generated filename:", fileName)

    // Upload to Supabase Storage - use the file directly, not buffer
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("gallery-images")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      })

    console.log("Upload result - Data:", uploadData, "Error:", uploadError)

    if (uploadError) {
      console.error("Upload error:", uploadError)

      // Check if bucket exists
      const { data: buckets, error: bucketError } = await supabase.storage.listBuckets()
      console.log("Available buckets:", buckets, "Bucket error:", bucketError)

      return NextResponse.json(
        {
          error: "Failed to upload image",
          details: uploadError.message,
          buckets: buckets?.map((b) => b.name) || [],
        },
        { status: 500 },
      )
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("gallery-images").getPublicUrl(fileName)

    console.log("Public URL generated:", publicUrl)

    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
      fileName: uploadData.path,
    })
  } catch (error) {
    console.error("Upload gallery image error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
