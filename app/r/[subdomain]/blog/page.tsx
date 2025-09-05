"use client"

import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, ArrowRight, Tag, Search } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Head from "next/head"

interface BlogPost {
  id: string
  title: string
  title_de?: string
  slug: string
  excerpt: string
  excerpt_de?: string
  content: string
  content_de?: string
  featured_image?: string
  featured_image_url?: string
  author: string
  published_at: string
  is_featured: boolean
  tags?: string[]
  reading_time?: number
  status: string
  created_at: string
  updated_at: string
}

export default function BlogPage() {
  const { restaurant, loading } = useRestaurantWebsite()
  const { language } = useLanguage()
  const params = useParams()
  const subdomain = params.subdomain as string

  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [error, setError] = useState("")

  // Helper function to get localized text
  const getLocalizedText = (englishText: string, germanText?: string | null | undefined) => {
    if (language === "de" && germanText && typeof germanText === "string" && germanText.trim() !== "") {
      return germanText
    }
    return englishText
  }

  // Helper function to get image URL with fallback
  const getImageUrl = (blog: BlogPost) => {
    // First try featured_image_url
    if (blog.featured_image_url && blog.featured_image_url.trim() !== "") {
      return blog.featured_image_url
    }

    // Then try to construct URL from featured_image
    if (blog.featured_image && blog.featured_image.trim() !== "") {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://lwvwhvozngmabgipjmdd.supabase.co"
      return `${supabaseUrl}/storage/v1/object/public/blog-images/${blog.featured_image}`
    }

    // Fallback to placeholder
    return "https://images.unsplash.com/photo-1481833761820-0509d3217039?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
  }

  // Fetch blog posts
  useEffect(() => {
    const fetchBlogPosts = async () => {
      if (!subdomain) {
        setLoadingPosts(false)
        return
      }

      try {
        console.log("Fetching blogs for subdomain:", subdomain)
        const response = await fetch(`/api/restaurant-blogs/${subdomain}`)

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const data = await response.json()
        console.log("Blog API response:", data)

        if (data.blogs && Array.isArray(data.blogs)) {
          setBlogPosts(data.blogs)
          console.log(`Loaded ${data.blogs.length} blog posts`)

          if (data.warning) {
            console.warn("API Warning:", data.warning)
          }
        } else {
          console.warn("No blogs found in API response")
          setBlogPosts([])
        }
      } catch (err) {
        console.error("Error fetching blog posts:", err)
        setError(err instanceof Error ? err.message : "Failed to load blog posts")
      } finally {
        setLoadingPosts(false)
      }
    }

    fetchBlogPosts()
  }, [subdomain])

  // Filter blog posts based on search
  const filteredPosts = blogPosts.filter((post) => {
    if (!searchTerm) return true

    const title = getLocalizedText(post.title, post.title_de).toLowerCase()
    const excerpt = getLocalizedText(post.excerpt, post.excerpt_de).toLowerCase()
    const author = (post.author || "").toLowerCase()
    const tags = (post.tags || []).join(" ").toLowerCase()
    const searchLower = searchTerm.toLowerCase()

    return (
      title.includes(searchLower) ||
      excerpt.includes(searchLower) ||
      author.includes(searchLower) ||
      tags.includes(searchLower)
    )
  })

  // Separate featured and regular posts
  const featuredPosts = filteredPosts.filter((post) => post.is_featured)
  const regularPosts = filteredPosts.filter((post) => !post.is_featured)

  if (loading || loadingPosts) {
    return (
      <div className="min-h-screen bg-black">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-900"></div>
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="h-48 bg-gray-900 rounded"></div>
                  <div className="h-4 bg-gray-900 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-900 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Restaurant Not Found</h1>
          <p className="text-gray-400">The restaurant you are looking for could not be found.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Error Loading Blog</h1>
          <p className="text-gray-400 mb-8">{error}</p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return "Recently"
    }
  }

  const pageTitle = `${restaurant.name} Blog - Culinary Stories & Insights | Indefusion`
  const pageDescription = `Discover culinary stories, recipes, and insights from ${restaurant.name}. Read our latest blog posts about food, cooking, and restaurant experiences.`

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta
          name="keywords"
          content={`${restaurant.name} blog, culinary stories, recipes, ${restaurant.city} restaurant, food blog, cooking tips, Indefusion`}
        />
        <meta name="robots" content="index, follow" />
        <meta name="language" content={language === "de" ? "German" : "English"} />

        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://indefusion.com/r/${subdomain}/blog`} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta
          property="og:image"
          content={
            featuredPosts[0]
              ? getImageUrl(featuredPosts[0])
              : "https://images.unsplash.com/photo-1481833761820-0509d3217039"
          }
        />
        <meta property="og:site_name" content="Indefusion" />
        <meta property="og:locale" content={language === "de" ? "de_DE" : "en_US"} />

        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={`https://indefusion.com/r/${subdomain}/blog`} />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta
          property="twitter:image"
          content={
            featuredPosts[0]
              ? getImageUrl(featuredPosts[0])
              : "https://images.unsplash.com/photo-1481833761820-0509d3217039"
          }
        />

        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#D4AF37" />
        <link rel="canonical" content={`https://indefusion.com/r/${subdomain}/blog`} />
      </Head>

      <div className="min-h-screen bg-black">
        {/* Hero Section */}
        <div className="relative h-96 flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${restaurant.cover_image_url || "https://images.unsplash.com/photo-1481833761820-0509d3217039?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"})`,
            }}
          >
            <div className="absolute inset-0 bg-black/80"></div>
          </div>

          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
              <span className="text-primary-500 text-sm uppercase tracking-[0.3em] font-medium">Our Blog</span>
              <div className="w-24 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <h1 className="text-5xl md:text-7xl font-serif font-light mb-8 leading-none">
              Stories &<span className="block text-primary-500 italic">Insights</span>
            </h1>

            <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed">
              Discover the stories behind our dishes, culinary insights, and the passion that drives our kitchen
            </p>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-black py-16 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-primary-500 w-5 h-5" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-16 pr-6 py-4 bg-transparent border-2 border-primary-500/30 focus:border-primary-500 text-white placeholder-gray-400 text-center uppercase tracking-wider transition-all duration-300"
              />
            </div>
          </div>
        </div>

        {/* Blog Content */}
        <section className="py-24 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-20">
                <h3 className="text-2xl font-serif text-white mb-4">
                  {searchTerm ? "No articles found" : "No blog posts yet"}
                </h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  {searchTerm
                    ? "Try adjusting your search to find what you're looking for."
                    : "We're working on some great content. Check back soon!"}
                </p>
                {searchTerm && (
                  <Button
                    onClick={() => setSearchTerm("")}
                    variant="outline"
                    className="mt-6 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-20">
                {/* Featured Posts */}
                {featuredPosts.length > 0 && (
                  <div>
                    <div className="text-center mb-16">
                      <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
                      <h2 className="text-4xl font-serif font-light text-white mb-4">Featured Articles</h2>
                      <div className="w-24 h-px bg-primary-500 mx-auto"></div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {featuredPosts.map((post) => (
                        <BlogPostCard
                          key={post.id}
                          post={post}
                          getLocalizedText={getLocalizedText}
                          getImageUrl={getImageUrl}
                          formatDate={formatDate}
                          featured
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Regular Posts */}
                {regularPosts.length > 0 && (
                  <div>
                    <div className="text-center mb-16">
                      <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
                      <h2 className="text-4xl font-serif font-light text-white mb-4">Latest Articles</h2>
                      <div className="w-24 h-px bg-primary-500 mx-auto"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {regularPosts.map((post) => (
                        <BlogPostCard
                          key={post.id}
                          post={post}
                          getLocalizedText={getLocalizedText}
                          getImageUrl={getImageUrl}
                          formatDate={formatDate}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

// Blog Post Card Component
function BlogPostCard({
  post,
  getLocalizedText,
  getImageUrl,
  formatDate,
  featured = false,
}: {
  post: BlogPost
  getLocalizedText: (english: string, german?: string | null) => string
  getImageUrl: (post: BlogPost) => string
  formatDate: (dateString: string) => string
  featured?: boolean
}) {
  return (
    <div
      className={`bg-black/50 border border-white/10 hover:border-primary-500/30 transition-all duration-500 group rounded-none overflow-hidden ${featured ? "lg:col-span-1" : ""}`}
    >
      <div className={`aspect-[16/10] overflow-hidden ${featured ? "lg:aspect-[16/12]" : ""}`}>
        <img
          src={getImageUrl(post) || "/placeholder.svg"}
          alt={getLocalizedText(post.title, post.title_de)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            console.error("Image failed to load:", getImageUrl(post))
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1481833761820-0509d3217039?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
          }}
        />
      </div>

      <div className={`p-6 ${featured ? "lg:p-8" : ""}`}>
        {/* Meta Information */}
        <div className="flex items-center space-x-4 mb-4 text-sm text-gray-400">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(post.published_at)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <User className="w-4 h-4" />
            <span>{post.author || "Admin"}</span>
          </div>
          {post.reading_time && (
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{post.reading_time} min read</span>
            </div>
          )}
        </div>

        {/* Featured Badge */}
        {post.is_featured && (
          <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/30 rounded-none mb-4">Featured</Badge>
        )}

        {/* Title */}
        <h3
          className={`font-serif font-light text-white mb-4 group-hover:text-primary-400 transition-colors leading-tight ${featured ? "text-2xl lg:text-3xl" : "text-xl"}`}
        >
          {getLocalizedText(post.title, post.title_de)}
        </h3>

        {/* Excerpt */}
        <p className={`text-gray-300 leading-relaxed mb-6 ${featured ? "text-base" : "text-sm"}`}>
          {getLocalizedText(post.excerpt, post.excerpt_de)}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center space-x-1 text-xs text-primary-400 bg-primary-500/10 border border-primary-500/20 px-2 py-1"
              >
                <Tag className="w-3 h-3" />
                <span>{tag}</span>
              </span>
            ))}
          </div>
        )}

        {/* Read More Link */}
        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center space-x-2 text-primary-500 hover:text-primary-400 transition-colors font-medium uppercase tracking-wider text-sm"
        >
          <span>Read More</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
