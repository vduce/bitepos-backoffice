import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    console.log("=== Blog Image Upload Started ===")

    // Get the form data
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      console.error("No file provided in request")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file
    console.log("File details:", {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
    })

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      console.error("File too large:", file.size, "bytes")
      return NextResponse.json({ error: "File size must be less than 5MB" }, { status: 400 })
    }

    // Check file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]
    if (!allowedTypes.includes(file.type)) {
      console.error("Invalid file type:", file.type)
      return NextResponse.json(
        { error: `File type ${file.type} not allowed. Allowed types: ${allowedTypes.join(", ")}` },
        { status: 400 },
      )
    }

    // Create Supabase client
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("Authentication error:", authError)
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    console.log("User authenticated:", user.id)

    // Generate unique filename with user folder structure
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split(".").pop()
    const fileName = `${user.id}/${timestamp}-${randomString}.${fileExtension}`

    console.log("Generated filename:", fileName)

    // Check if bucket exists by trying to list objects (alternative to listBuckets)
    console.log("Checking bucket accessibility...")
    const { data: testList, error: listError } = await supabase.storage.from("blog-images").list("", { limit: 1 })

    if (listError) {
      console.error("Bucket access error:", listError)

      // Check if it's a bucket not found error
      if (listError.message?.includes("not found") || listError.message?.includes("does not exist")) {
        return NextResponse.json(
          {
            error: "Blog images storage bucket not found",
            details: "Please run the setup script: scripts/175-fix-blog-image-display.sql",
            bucketError: listError.message,
          },
          { status: 500 },
        )
      }

      return NextResponse.json(
        {
          error: "Storage bucket access denied",
          details: "Please check storage permissions and RLS policies",
          bucketError: listError.message,
        },
        { status: 500 },
      )
    }

    console.log("Bucket accessible, proceeding with upload...")

    // Upload the file directly (no buffer conversion to avoid getAll error)
    console.log("Starting file upload...")
    const { data: uploadData, error: uploadError } = await supabase.storage.from("blog-images").upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    })

    if (uploadError) {
      console.error("Upload error details:", {
        message: uploadError.message,
        name: uploadError.name,
        stack: uploadError.stack,
      })

      // Check for specific error types
      if (uploadError.message?.includes("getAll is not a function")) {
        return NextResponse.json(
          {
            error: "File upload format error",
            details: "There was an issue processing the file. Please try again with a different image.",
            uploadError: "File processing error",
          },
          { status: 500 },
        )
      }

      return NextResponse.json(
        {
          error: "Failed to upload image",
          details: uploadError.message,
          uploadError: uploadError.message,
        },
        { status: 500 },
      )
    }

    console.log("Upload successful:", uploadData)

    // Get the public URL
    const { data: urlData } = supabase.storage.from("blog-images").getPublicUrl(fileName)

    if (!urlData?.publicUrl) {
      console.error("Failed to get public URL")
      return NextResponse.json({ error: "Failed to get image URL" }, { status: 500 })
    }

    console.log("Public URL generated:", urlData.publicUrl)
    console.log("=== Blog Image Upload Completed Successfully ===")

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      fileName: fileName,
      fileSize: file.size,
      fileType: file.type,
      // Return both for backward compatibility
      featured_image: fileName,
      featured_image_url: urlData.publicUrl,
    })
  } catch (error) {
    console.error("Unexpected upload error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 },
    )
  }
}
