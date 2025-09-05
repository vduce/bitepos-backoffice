import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath, revalidateTag } from "next/cache"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { path, tag } = body

    console.log("Revalidation request:", { path, tag })

    if (path) {
      revalidatePath(path)
      console.log("Revalidated path:", path)
    }

    if (tag) {
      revalidateTag(tag)
      console.log("Revalidated tag:", tag)
    }

    return NextResponse.json({
      success: true,
      message: "Revalidation completed",
      revalidated: {
        path: path || null,
        tag: tag || null,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Revalidation error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to revalidate",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const path = searchParams.get("path")
    const tag = searchParams.get("tag")

    console.log("Revalidation GET request:", { path, tag })

    if (path) {
      revalidatePath(path)
      console.log("Revalidated path:", path)
    }

    if (tag) {
      revalidateTag(tag)
      console.log("Revalidated tag:", tag)
    }

    return NextResponse.json({
      success: true,
      message: "Revalidation completed",
      revalidated: {
        path: path || null,
        tag: tag || null,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Revalidation error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to revalidate",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
