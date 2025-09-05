import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ subdomain: string }> }) {
  try {
    console.log("=== Restaurant Blogs API ===")

    const supabase = createClient()
    const { subdomain } = await params

    console.log("Fetching blogs for subdomain:", subdomain)

    // First, find the restaurant by subdomain
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, name")
      .eq("subdomain", subdomain)
      .single()

    if (restaurantError || !restaurant) {
      console.error("Restaurant not found:", restaurantError)
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    console.log("Found restaurant:", restaurant.id, restaurant.name)

    // Fetch published blogs for the restaurant with all available fields
    // Using COALESCE to handle missing columns gracefully
    const { data: blogs, error: blogsError } = await supabase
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
      .eq("restaurant_id", restaurant.id)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })

    if (blogsError) {
      console.error("Error fetching blogs:", blogsError)

      // If it's a column error, try a simpler query
      if (blogsError.message.includes("column") && blogsError.message.includes("does not exist")) {
        console.log("Column error detected, trying simplified query...")

        const { data: simplifiedBlogs, error: simplifiedError } = await supabase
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
          .eq("restaurant_id", restaurant.id)
          .eq("status", "published")
          .order("created_at", { ascending: false })

        if (simplifiedError) {
          return NextResponse.json({ error: simplifiedError.message }, { status: 500 })
        }

        // Add default values for missing fields
        const processedBlogs = simplifiedBlogs?.map((blog) => ({
          ...blog,
          author: "Admin", // Default author
          published_at: blog.created_at, // Use created_at as fallback
          is_featured: false, // Default not featured
          tags: [], // Default empty tags
          reading_time: Math.max(1, Math.round((blog.content?.length || 0) / 1000)), // Rough estimate
        }))

        return NextResponse.json({
          blogs: processedBlogs || [],
          restaurant_id: restaurant.id,
          restaurant_name: restaurant.name,
          count: processedBlogs?.length || 0,
          message: "Blogs fetched successfully (simplified)",
          warning: "Some blog fields may be missing - please run database migration",
        })
      }

      return NextResponse.json({ error: blogsError.message }, { status: 500 })
    }

    console.log(`Blogs fetched successfully: ${blogs?.length || 0} blogs found`)

    // Process blogs to ensure image URLs are properly formatted
    const processedBlogs = blogs?.map((blog) => {
      let imageUrl = blog.featured_image_url

      // If featured_image_url is missing but featured_image exists, generate URL
      if (!imageUrl && blog.featured_image) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (supabaseUrl) {
          // Handle both old format (just filename) and new format (user_id/filename)
          const imagePath = blog.featured_image.startsWith("http") ? blog.featured_image : blog.featured_image
          imageUrl = `${supabaseUrl}/storage/v1/object/public/blog-images/${imagePath}`
        }
      }

      // Ensure all required fields have default values
      const processedBlog = {
        ...blog,
        featured_image_url: imageUrl,
        author: blog.author || "Admin",
        published_at: blog.published_at || blog.created_at,
        is_featured: blog.is_featured || false,
        tags: blog.tags || [],
        reading_time: blog.reading_time || Math.max(1, Math.round((blog.content?.length || 0) / 1000)),
      }

      // Log image processing for debugging
      if (process.env.NODE_ENV === "development") {
        console.log(`Blog "${blog.title}":`, {
          featured_image: blog.featured_image,
          featured_image_url: blog.featured_image_url,
          processed_url: imageUrl,
          author: processedBlog.author,
          published_at: processedBlog.published_at,
        })
      }

      return processedBlog
    })

    return NextResponse.json({
      blogs: processedBlogs || [],
      restaurant_id: restaurant.id,
      restaurant_name: restaurant.name,
      count: processedBlogs?.length || 0,
      message: "Blogs fetched successfully",
    })
  } catch (error) {
    console.error("Restaurant Blogs API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}
