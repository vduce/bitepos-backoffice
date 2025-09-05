"use client"

import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, ArrowLeft, Tag, Share2 } from "lucide-react"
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
  author: string
  published_at: string
  is_featured: boolean
  tags?: string[]
  reading_time?: number
}

export default function BlogPostPage() {
  const { restaurant, loading } = useRestaurantWebsite()
  const { language } = useLanguage()
  const params = useParams()
  const slug = params.slug as string

  const [blogPost, setBlogPost] = useState<BlogPost | null>(null)
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([])
  const [loadingPost, setLoadingPost] = useState(true)
  const [error, setError] = useState("")

  // Helper function to get localized text
  const getLocalizedText = (englishText: string, germanText?: string | null | undefined) => {
    if (language === "de" && germanText && typeof germanText === "string" && germanText.trim() !== "") {
      return germanText
    }
    return englishText
  }

  // Fetch blog post and related posts
  useEffect(() => {
    const fetchBlogPost = async () => {
      if (!restaurant?.subdomain || !slug) {
        setLoadingPost(false)
        return
      }

      try {
        const response = await fetch(`/api/restaurant-blogs/${restaurant.subdomain}`)
        if (!response.ok) {
          throw new Error("Failed to fetch blog posts")
        }

        const data = await response.json()
        console.log("Blog API response:", data)

        // The API returns { blogs: [...], restaurant_id: ..., message: ... }
        if (data.blogs && Array.isArray(data.blogs)) {
          const post = data.blogs.find((p: BlogPost) => p.slug === slug)
          if (post) {
            setBlogPost(post)
            // Get related posts (exclude current post)
            const related = data.blogs.filter((p: BlogPost) => p.slug !== slug).slice(0, 3)
            setRelatedPosts(related)
          } else {
            setError("Blog post not found")
          }
        } else {
          setError("No blogs found")
        }
      } catch (err) {
        console.error("Error fetching blog post:", err)
        setError(err instanceof Error ? err.message : "Failed to load blog post")
      } finally {
        setLoadingPost(false)
      }
    }

    fetchBlogPost()
  }, [restaurant?.subdomain, slug])

  if (loading || loadingPost) {
    return (
      <div className="min-h-screen bg-black">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-900"></div>
          <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="space-y-4">
              <div className="h-8 bg-gray-900 rounded w-3/4"></div>
              <div className="h-4 bg-gray-900 rounded w-1/2"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-900 rounded"></div>
                <div className="h-4 bg-gray-900 rounded"></div>
                <div className="h-4 bg-gray-900 rounded w-5/6"></div>
              </div>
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

  if (error || !blogPost) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Blog Post Not Found</h1>
          <p className="text-gray-400 mb-8">{error || "The blog post you are looking for could not be found."}</p>
          <Button
            asChild
            variant="outline"
            className="border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent"
          >
            <Link href="/blog">Back to Blog</Link>
          </Button>
        </div>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const pageTitle = `${getLocalizedText(blogPost.title, blogPost.title_de)} | ${restaurant.name} Blog - Indefusion`
  const pageDescription = getLocalizedText(blogPost.excerpt, blogPost.excerpt_de)

  return (
    <>
      <Head>
        {/* Primary Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta
          name="keywords"
          content={`${restaurant.name} blog, ${blogPost.tags?.join(", ") || "culinary story"}, ${restaurant.city} restaurant, food blog, Indefusion`}
        />
        <meta name="robots" content="index, follow" />
        <meta name="language" content={language === "de" ? "German" : "English"} />
        <meta name="author" content={`${blogPost.author} - Indefusion`} />
        <meta name="article:published_time" content={blogPost.published_at} />
        <meta name="article:author" content={blogPost.author} />
        {blogPost.tags && <meta name="article:tag" content={blogPost.tags.join(", ")} />}

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://indefusion.com/r/${restaurant.subdomain}/blog/${blogPost.slug}`} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta
          property="og:image"
          content={blogPost.featured_image || "https://images.unsplash.com/photo-1481833761820-0509d3217039"}
        />
        <meta property="og:site_name" content="Indefusion" />
        <meta property="og:locale" content={language === "de" ? "de_DE" : "en_US"} />
        <meta property="article:published_time" content={blogPost.published_at} />
        <meta property="article:author" content={blogPost.author} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta
          property="twitter:url"
          content={`https://indefusion.com/r/${restaurant.subdomain}/blog/${blogPost.slug}`}
        />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta
          property="twitter:image"
          content={blogPost.featured_image || "https://images.unsplash.com/photo-1481833761820-0509d3217039"}
        />
        <meta property="twitter:site" content="@Indefusion" />

        {/* Additional Meta Tags */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#D4AF37" />
        <link rel="canonical" content={`https://indefusion.com/r/${restaurant.subdomain}/blog/${blogPost.slug}`} />
      </Head>

      <div className="min-h-screen bg-black">
        {/* Hero Section */}
        <div className="relative h-96 flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${blogPost.featured_image_url || "https://images.unsplash.com/photo-1481833761820-0509d3217039?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"})`,
            }}
          >
            <div className="absolute inset-0 bg-black/80"></div>
          </div>

          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <div className="mb-8">
              <Button
                asChild
                variant="outline"
                className="border-primary-500/30 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent mb-6"
              >
                <Link href="/blog" className="inline-flex items-center space-x-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Blog</span>
                </Link>
              </Button>
            </div>

            {blogPost.is_featured && (
              <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/30 rounded-none mb-6">
                Featured Article
              </Badge>
            )}

            <h1 className="text-4xl md:text-6xl font-serif font-light mb-8 leading-tight">
              {getLocalizedText(blogPost.title, blogPost.title_de)}
            </h1>

            <div className="flex items-center justify-center space-x-6 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(blogPost.published_at)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>{blogPost.author}</span>
              </div>
              {blogPost.reading_time && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{blogPost.reading_time} min read</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Article Content */}
        <section className="py-24 bg-black">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Article Body */}
            <div className="prose prose-lg prose-invert max-w-none mb-12">
              <div
                className="text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: getLocalizedText(blogPost.content, blogPost.content_de),
                }}
              />
            </div>

            {/* Tags */}
            {blogPost.tags && blogPost.tags.length > 0 && (
              <div className="border-t border-primary-500/20 pt-8 mb-12">
                <h3 className="text-lg font-serif text-white mb-4">Tags</h3>
                <div className="flex flex-wrap gap-3">
                  {blogPost.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center space-x-2 text-sm text-primary-400 bg-primary-500/10 border border-primary-500/20 px-4 py-2"
                    >
                      <Tag className="w-4 h-4" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Share Section */}
            <div className="border-t border-primary-500/20 pt-8 mb-12">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-serif text-white">Share this article</h3>
                <Button
                  variant="outline"
                  className="border-primary-500/30 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="py-24 bg-dark-950">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
                <h2 className="text-4xl font-serif font-light text-white mb-4">Related Articles</h2>
                <div className="w-24 h-px bg-primary-500 mx-auto"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedPosts.map((post) => (
                  <RelatedPostCard key={post.id} post={post} getLocalizedText={getLocalizedText} />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  )
}

// Related Post Card Component
function RelatedPostCard({
  post,
  getLocalizedText,
}: {
  post: BlogPost
  getLocalizedText: (english: string, german?: string | null) => string
}) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Link href={`/blog/${post.slug}`} className="group">
      <div className="bg-black/50 border border-white/10 hover:border-primary-500/30 transition-all duration-500 rounded-none overflow-hidden">
        <div className="aspect-[16/10] overflow-hidden">
          <img
            src={
              post.featured_image ||
              "https://images.unsplash.com/photo-1481833761820-0509d3217039?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" ||
              "/placeholder.svg"
            }
            alt={getLocalizedText(post.title, post.title_de)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </div>

        <div className="p-6">
          <div className="flex items-center space-x-4 mb-3 text-xs text-gray-400">
            <span>{formatDate(post.published_at)}</span>
            {post.reading_time && <span>{post.reading_time} min read</span>}
          </div>

          <h3 className="text-lg font-serif font-light text-white mb-3 group-hover:text-primary-400 transition-colors leading-tight">
            {getLocalizedText(post.title, post.title_de)}
          </h3>

          <p className="text-gray-300 text-sm leading-relaxed">{getLocalizedText(post.excerpt, post.excerpt_de)}</p>
        </div>
      </div>
    </Link>
  )
}
