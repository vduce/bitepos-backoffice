import { supabaseAdmin } from "@/lib/supabase-server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get("restaurant_id")

    console.log("Fetching blogs for restaurant:", restaurantId)

    if (!restaurantId) {
      return NextResponse.json({ error: "Restaurant ID is required" }, { status: 400 })
    }

    // Get authorization header
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Authorization header missing or invalid" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")

    // Verify the token using admin client
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      console.log("Auth error or no user found:", { authError, hasUser: !!user })
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify user has access to this restaurant
    const { data: restaurant, error: restaurantError } = await supabaseAdmin
      .from("restaurants")
      .select("id, name")
      .eq("id", restaurantId)
      .eq("user_id", user.id)
      .single()

    if (restaurantError || !restaurant) {
      console.log("Restaurant access error:", { restaurantError, restaurantId, userId: user.id })
      return NextResponse.json({ error: "Restaurant not found or access denied" }, { status: 404 })
    }

    // Fetch all blogs for the restaurant (including drafts for management)
    const { data: blogs, error: blogsError } = await supabaseAdmin
      .from("blogs")
      .select(`
        id,
        title,
        title_de,
        slug,
        excerpt,
        excerpt_de,
        content,
        content_de,
        featured_image,
        featured_image_url,
        author,
        published_at,
        is_featured,
        tags,
        reading_time,
        status,
        created_at,
        updated_at,
        restaurant_id
      `)
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false })

    if (blogsError) {
      console.error("Error fetching blogs:", blogsError)

      // Handle missing column errors gracefully
      if (blogsError.message.includes("column") && blogsError.message.includes("does not exist")) {
        console.log("Column error detected, trying simplified query...")

        const { data: simplifiedBlogs, error: simplifiedError } = await supabaseAdmin
          .from("blogs")
          .select(`
            id,
            title,
            title_de,
            slug,
            excerpt,
            excerpt_de,
            content,
            content_de,
            featured_image,
            featured_image_url,
            status,
            created_at,
            updated_at,
            restaurant_id
          `)
          .eq("restaurant_id", restaurantId)
          .order("created_at", { ascending: false })

        if (simplifiedError) {
          return NextResponse.json({ error: simplifiedError.message }, { status: 500 })
        }

        // Add default values for missing fields
        const processedBlogs = simplifiedBlogs?.map((blog: any) => ({
          ...blog,
          author_name: "Admin", // Default since author field is not available in simplified query
          published_at: blog.created_at,
          is_featured: false,
          tags: [],
          reading_time: Math.max(1, Math.round((blog.content?.length || 0) / 1000)),
        }))

        return NextResponse.json({
          blogs: processedBlogs || [],
          restaurant_id: restaurantId,
          restaurant_name: "Restaurant", // Default name since we're not fetching restaurant
          count: processedBlogs?.length || 0,
          message: "Blogs fetched successfully (simplified)",
          warning: "Some blog fields may be missing - please run database migration",
        })
      }

      return NextResponse.json({ error: blogsError.message }, { status: 500 })
    }

    // Process blogs to ensure all fields have proper values
    const processedBlogs = blogs?.map((blog: any) => {
      let imageUrl = blog.featured_image_url

      // Generate URL from featured_image if needed
      if (!imageUrl && blog.featured_image) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (supabaseUrl) {
          imageUrl = `${supabaseUrl}/storage/v1/object/public/blog-images/${blog.featured_image}`
        }
      }

      return {
        ...blog,
        featured_image_url: imageUrl,
        author_name: blog.author || "Admin",
        published_at: blog.published_at || blog.created_at,
        is_featured: blog.is_featured || false,
        tags: blog.tags || [],
        reading_time: blog.reading_time || Math.max(1, Math.round((blog.content?.length || 0) / 1000)),
      }
    })

    return NextResponse.json({
      blogs: processedBlogs || [],
      restaurant_id: restaurantId,
      restaurant_name: (restaurant as any)?.name || "Restaurant",
      count: processedBlogs?.length || 0,
      message: "Blogs fetched successfully",
    })
  } catch (error) {
    console.error("Blogs API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("Creating new blog post:", body)

    // Get authorization header
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Authorization header missing or invalid" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")

    // Verify the token using admin client
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify user has access to this restaurant
    const { data: restaurant, error: restaurantError } = await supabaseAdmin
      .from("restaurants")
      .select("id, name")
      .eq("id", body.restaurant_id)
      .eq("user_id", user.id)
      .single()

    if (restaurantError || !restaurant) {
      return NextResponse.json({ error: "Restaurant not found or access denied" }, { status: 404 })
    }

    // Generate slug from title if not provided
    const slug =
      body.slug ||
      body.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")

    // Calculate reading time if not provided
    const wordCount = (body.content || "").split(" ").length
    const readingTime = Math.max(1, Math.round(wordCount / 200)) // 200 words per minute

    // Prepare blog data
    const blogData = {
      title: body.title,
      title_de: body.title_de || null,
      slug: slug,
      excerpt: body.excerpt,
      excerpt_de: body.excerpt_de || null,
      content: body.content,
      content_de: body.content_de || null,
      featured_image: body.featured_image || null,
      featured_image_url: body.featured_image_url || null,
      author: body.author || "Admin",
      status: body.status || "draft",
      is_featured: body.is_featured || false,
      tags: body.tags || [],
      reading_time: body.reading_time || readingTime,
      restaurant_id: body.restaurant_id,
      published_at: body.status === "published" ? new Date().toISOString() : null,
    }

    // Insert the blog post
    const { data: blog, error: insertError } = await (supabaseAdmin as any).from("blogs").insert([blogData]).select().single()

    if (insertError) {
      console.error("Error creating blog:", insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    console.log("Blog created successfully:", (blog as any)?.id)

    return NextResponse.json({
      blog,
      message: "Blog post created successfully",
    })
  } catch (error) {
    console.error("Create blog API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
