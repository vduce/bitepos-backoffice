import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const type = formData.get("type") as string

    console.log("Received upload request:", {
      fileExists: !!file,
      fileName: file?.name,
      fileSize: file?.size,
      type,
    })

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!type || !["logo", "cover"].includes(type)) {
      return NextResponse.json({ error: "Invalid type. Must be 'logo' or 'cover'" }, { status: 400 })
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 })
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be less than 5MB" }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split(".").pop()
    const fileName = `${type}_${timestamp}_${randomString}.${fileExtension}`

    // Determine bucket based on type
    const bucketName = type === "logo" ? "restaurant-logos" : "restaurant-covers"

    console.log(`Uploading ${type} to bucket: ${bucketName}, filename: ${fileName}`)

    // Upload to Supabase Storage - pass the file directly, not as buffer
    const { data, error } = await supabase.storage.from(bucketName).upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    })

    if (error) {
      console.error("Supabase storage error:", error)
      return NextResponse.json({ error: `Failed to upload ${type}: ${error.message}` }, { status: 500 })
    }

    // Get public URL
    const { data: urlData } = supabase.storage.from(bucketName).getPublicUrl(fileName)

    if (!urlData?.publicUrl) {
      return NextResponse.json({ error: "Failed to get public URL" }, { status: 500 })
    }

    console.log(`${type} uploaded successfully:`, urlData.publicUrl)

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      fileName: fileName,
      type: type,
    })
  } catch (error) {
    console.error("Error in upload-logo API:", error)
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 },
    )
  }
}
