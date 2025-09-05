"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Camera, Grid, List } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"

interface GalleryCategory {
  id: string
  name: string
  name_de?: string
  description?: string
  description_de?: string
}

interface GalleryImage {
  id: string
  title: string
  title_de?: string
  description?: string
  description_de?: string
  image_url: string
  alt_text: string
  alt_text_de?: string
  category_id: string
  gallery_categories: {
    id: string
    name: string
    name_de?: string
  }
}

interface Restaurant {
  id: string
  name: string
  subdomain: string
  cover_image_url?: string
  city?: string
}

export default function WebsiteGalleryPage() {
  const params = useParams()
  const subdomain = params.subdomain as string
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [images, setImages] = useState<GalleryImage[]>([])
  const [categories, setCategories] = useState<GalleryCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"grid" | "masonry">("grid")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [language] = useState("en") // Default to English

  // Helper function to get localized text
  const getLocalizedText = (englishText: string | null | undefined, germanText?: string | null | undefined) => {
    if (language === "de" && germanText && typeof germanText === "string" && germanText.trim() !== "") {
      return germanText
    }
    return englishText || ""
  }

  // Fetch gallery data
  useEffect(() => {
    const fetchGalleryData = async () => {
      if (!subdomain) {
        setLoading(false)
        return
      }

      try {
        console.log("Fetching gallery data for subdomain:", subdomain)
        const response = await fetch(`/api/restaurant-gallery/${subdomain}`)

        if (!response.ok) {
          console.error("Failed to fetch gallery data:", response.status)
          setError(`Failed to load gallery (${response.status})`)
          setLoading(false)
          return
        }

        const data = await response.json()
        console.log("Gallery data received:", data)

        if (data.success) {
          setRestaurant(data.restaurant)
          setImages(data.images || [])
          setCategories(data.categories || [])
        } else {
          setError(data.error || "Failed to load gallery data")
        }
      } catch (error) {
        console.error("Error fetching gallery data:", error)
        setError("An error occurred while loading the gallery")
      } finally {
        setLoading(false)
      }
    }

    fetchGalleryData()
  }, [subdomain])

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-900"></div>
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 bg-gray-900 rounded"></div>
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
          <h1 className="text-2xl font-bold text-white mb-4">Error Loading Gallery</h1>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    )
  }

  // Get unique categories from images if no categories were returned
  const uniqueCategories =
    categories.length > 0
      ? categories
      : Array.from(new Set(images.map((img) => img.gallery_categories?.name || ""))).map((name) => ({
          id: name,
          name: name,
          name_de: name,
        }))

  // Filter images by category
  const filteredImages =
    selectedCategory === "all"
      ? images
      : images.filter(
          (image) =>
            image.category_id === selectedCategory ||
            image.gallery_categories?.name?.toLowerCase() === selectedCategory.toLowerCase(),
        )

  // Fallback images if none uploaded
  const fallbackImages = [
    {
      id: "1",
      title: "Restaurant Interior",
      image_url:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Elegant restaurant interior",
      category_id: "interior",
      gallery_categories: { id: "interior", name: "Interior" },
      description: "Our beautifully designed dining space",
    },
    {
      id: "2",
      title: "Signature Dish",
      image_url:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Gourmet dish presentation",
      category_id: "food",
      gallery_categories: { id: "food", name: "Food" },
      description: "One of our most popular creations",
    },
    {
      id: "3",
      title: "Chef at Work",
      image_url:
        "https://images.unsplash.com/photo-1551218808-94e220e084d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Chef preparing food",
      category_id: "kitchen",
      gallery_categories: { id: "kitchen", name: "Kitchen" },
      description: "Behind the scenes in our kitchen",
    },
    {
      id: "4",
      title: "Fine Dining Experience",
      image_url:
        "https://images.unsplash.com/photo-1559339352-11d035aa65de?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Elegant table setting",
      category_id: "atmosphere",
      gallery_categories: { id: "atmosphere", name: "Atmosphere" },
      description: "Perfect for special occasions",
    },
    {
      id: "5",
      title: "Fresh Ingredients",
      image_url:
        "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Fresh cooking ingredients",
      category_id: "food",
      gallery_categories: { id: "food", name: "Food" },
      description: "We use only the finest ingredients",
    },
    {
      id: "6",
      title: "Private Dining",
      image_url:
        "https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      alt_text: "Private dining room",
      category_id: "interior",
      gallery_categories: { id: "interior", name: "Interior" },
      description: "Intimate dining for special events",
    },
  ]

  const imagesToShow =
    filteredImages.length > 0
      ? filteredImages
      : fallbackImages.filter(
          (img) =>
            selectedCategory === "all" ||
            img.category_id === selectedCategory ||
            img.gallery_categories?.name?.toLowerCase() === selectedCategory.toLowerCase(),
        )

  console.log("Images to show:", imagesToShow.length, "Selected category:", selectedCategory)

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div
        className="relative h-96 bg-cover bg-center"
        style={{
          backgroundImage: `url(${restaurant.cover_image_url || "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"})`,
        }}
      >
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="relative z-10 flex items-center justify-center h-full text-white text-center px-4">
          <div className="max-w-4xl">
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded text-yellow-400 text-sm uppercase tracking-widest font-medium">
                Gallery
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 leading-tight">Visual Journey</h1>
            <p className="text-xl text-gray-200 font-light max-w-2xl mx-auto leading-relaxed">
              Step into our world through these carefully curated moments of culinary artistry and elegant ambiance
            </p>
          </div>
        </div>
      </div>

      {/* Gallery Content */}
      <section className="py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Controls */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => setSelectedCategory("all")}
                variant={selectedCategory === "all" ? "default" : "outline"}
                className={`px-4 py-2 rounded-none uppercase tracking-wider transition-all duration-300 ${
                  selectedCategory === "all"
                    ? "bg-yellow-500 text-black hover:bg-yellow-600"
                    : "border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black bg-transparent"
                }`}
              >
                All
              </Button>
              {uniqueCategories.map((category) => (
                <Button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  className={`px-4 py-2 rounded-none uppercase tracking-wider transition-all duration-300 ${
                    selectedCategory === category.id
                      ? "bg-yellow-500 text-black hover:bg-yellow-600"
                      : "border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black bg-transparent"
                  }`}
                >
                  {getLocalizedText(category.name, category.name_de)}
                </Button>
              ))}
              {/* Fallback categories if none from database */}
              {uniqueCategories.length === 0 &&
                ["Food", "Interior", "Kitchen", "Atmosphere"].map((cat) => (
                  <Button
                    key={cat.toLowerCase()}
                    onClick={() => setSelectedCategory(cat.toLowerCase())}
                    variant={selectedCategory === cat.toLowerCase() ? "default" : "outline"}
                    className={`px-4 py-2 rounded-none uppercase tracking-wider transition-all duration-300 ${
                      selectedCategory === cat.toLowerCase()
                        ? "bg-yellow-500 text-black hover:bg-yellow-600"
                        : "border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black bg-transparent"
                    }`}
                  >
                    {cat}
                  </Button>
                ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setViewMode("grid")}
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                className={`p-2 rounded-none ${
                  viewMode === "grid" ? "bg-yellow-500 text-black" : "border-white/20 text-white hover:bg-white/10"
                }`}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                onClick={() => setViewMode("masonry")}
                variant={viewMode === "masonry" ? "default" : "outline"}
                size="sm"
                className={`p-2 rounded-none ${
                  viewMode === "masonry" ? "bg-yellow-500 text-black" : "border-white/20 text-white hover:bg-white/10"
                }`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Gallery Grid */}
          {imagesToShow.length === 0 ? (
            <div className="text-center py-16">
              <Camera className="h-16 w-16 text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-white mb-4">No Images Found</h3>
              <p className="text-gray-400 max-w-md mx-auto">
                {selectedCategory === "all"
                  ? "No images have been uploaded to the gallery yet."
                  : `No images found in the ${selectedCategory} category.`}
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                viewMode === "grid"
                  ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {imagesToShow.map((image, index) => (
                <Card
                  key={image.id}
                  className="bg-black/50 border border-white/10 hover:border-yellow-500/30 transition-all duration-300 group overflow-hidden"
                >
                  <div
                    className={`relative overflow-hidden ${
                      viewMode === "masonry" && index % 3 === 1 ? "h-80" : "h-64"
                    }`}
                  >
                    <img
                      src={image.image_url || "/placeholder.svg"}
                      alt={getLocalizedText(image.alt_text, image.alt_text_de)}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="text-white text-center p-4">
                        <h3 className="text-lg font-semibold mb-2">{getLocalizedText(image.title, image.title_de)}</h3>
                        {image.description && (
                          <p className="text-sm text-gray-300 mb-3">
                            {getLocalizedText(image.description, image.description_de)}
                          </p>
                        )}
                        <Badge variant="outline" className="border-yellow-500 text-yellow-400 bg-transparent">
                          {getLocalizedText(image.gallery_categories?.name, image.gallery_categories?.name_de)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-6">
            <span className="inline-block px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-yellow-400 text-sm uppercase tracking-widest font-medium">
              Experience It Yourself
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
            Ready to Create Your Own Memories?
          </h2>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Join us for an unforgettable dining experience where every moment becomes a cherished memory
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button
              asChild
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-8 py-4 rounded-none transition-all duration-300 hover:shadow-lg uppercase tracking-wider"
            >
              <Link href={`/r/${restaurant.subdomain}/contact`}>Make Reservation</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black bg-transparent px-8 py-4 rounded-none transition-all duration-300 uppercase tracking-wider"
            >
              <Link href={`/r/${restaurant.subdomain}/menu`}>View Our Menu</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
