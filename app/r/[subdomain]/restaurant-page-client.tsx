"use client"

import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  ChefHat,
  Wine,
  Calendar,
  ArrowRight,
  Leaf,
  Award,
  Heart,
  Wheat,
  AlertCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import Image from "next/image"
import Script from "next/script"
import { getLocalizedText, processAllergens, formatPrice, safeLog } from "@/lib/safe-string-utils"

interface MenuItem {
  id: string
  name: string
  name_de?: string
  description: string
  description_de?: string
  price: number
  vat_rate?: number
  is_featured: boolean
  is_vegetarian: boolean
  is_vegan?: boolean
  is_gluten_free?: boolean
  is_non_veg: boolean
  ingredients?: string[] | string
  ingredients_de?: string[] | string
  allergens?: string[]
  image_url?: string
}

interface DailySpecial {
  id: string
  restaurant_id: string
  image_url: string
  is_active: boolean
  created_at: string
}

interface Offer {
  id: string
  restaurant_id: string
  title?: string
  title_de?: string
  description?: string
  description_de?: string
  image_url: string
  display_order: number
  is_active: boolean
  created_at: string
}

export default function RestaurantPageClient() {
  const { restaurant, loading, error } = useRestaurantWebsite()
  const { language, t } = useLanguage()
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([])
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [menuError, setMenuError] = useState<string>("")
  const [offers, setOffers] = useState<Offer[]>([])
  const [dailySpecial, setDailySpecial] = useState<DailySpecial | null>(null)
  const [loadingSpecial, setLoadingSpecial] = useState(true)
  const [hasOffers, setHasOffers] = useState(false)

  // Fetch featured menu items
  useEffect(() => {
    const fetchFeaturedItems = async () => {
      if (!restaurant?.id) {
        safeLog("No restaurant ID available, skipping menu fetch")
        setLoadingMenu(false)
        return
      }

      try {
        safeLog("Fetching featured items for restaurant:", restaurant.id)
        setLoadingMenu(true)
        setMenuError("")

        const response = await fetch(`/api/menu/${restaurant.id}`)
        safeLog("Menu API response status:", response.status)

        if (!response.ok) {
          const errorText = await response.text()
          safeLog("Menu API error response:", errorText)
          throw new Error(`HTTP ${response.status}: ${errorText}`)
        }

        const data = await response.json()
        safeLog("Menu API Response:", {
          success: data.success,
          totalItems: data.menuItems?.length || 0,
          featuredItemsFromAPI: data.featuredItems?.length || 0,
          stats: data.stats,
          error: data.error,
        })

        if (!data.success) {
          throw new Error(data.error || "Failed to fetch menu data")
        }

        // Use the featuredItems from API response if available, otherwise filter manually
        let featured: MenuItem[] = []
        if (data.featuredItems && data.featuredItems.length > 0) {
          featured = data.featuredItems.slice(0, 6)
          safeLog("Using featuredItems from API:", featured.length)
        } else if (data.menuItems && data.menuItems.length > 0) {
          // Fallback to manual filtering
          featured = data.menuItems.filter((item: MenuItem) => item.is_featured).slice(0, 6)
          safeLog("Using manual filtering for featured items:", featured.length)
        } else if (data.items && data.items.length > 0) {
          // Legacy support
          featured = data.items.filter((item: MenuItem) => item.is_featured).slice(0, 6)
          safeLog("Using legacy items array for featured items:", featured.length)
        }

        // Process featured items to ensure data integrity
        const processedFeatured = featured.map((item) => ({
          ...item,
          allergens: processAllergens(item.allergens),
          ingredients: Array.isArray(item.ingredients) ? item.ingredients : [],
          ingredients_de: Array.isArray(item.ingredients_de) ? item.ingredients_de : [],
        }))

        safeLog(
          "Final featured items:",
          processedFeatured.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            is_featured: item.is_featured,
            allergens: item.allergens?.length || 0,
          })),
        )

        setFeaturedItems(processedFeatured)
      } catch (error) {
        safeLog("Error fetching featured items:", error)
        setMenuError(error instanceof Error ? error.message : "Failed to load menu")
      } finally {
        setLoadingMenu(false)
      }
    }

    fetchFeaturedItems()
  }, [restaurant?.id])

  // Fetch offers and daily special
  useEffect(() => {
    const fetchOffers = async () => {
      if (!restaurant?.id) {
        setLoadingSpecial(false)
        return
      }

      try {
        setLoadingSpecial(true)
        const response = await fetch(`/api/daily-special/${restaurant.id}`)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = await response.json()
        
        if (data.success) {
          setOffers(data.offers || [])
          setDailySpecial(data.dailySpecial || null)
          setHasOffers(data.hasOffers || false)
        } else {
          setOffers([])
          setDailySpecial(null)
          setHasOffers(false)
        }
      } catch (error) {
        console.error('Error fetching offers:', error)
        setOffers([])
        setDailySpecial(null)
        setHasOffers(false)
      } finally {
        setLoadingSpecial(false)
      }
    }

    fetchOffers()
  }, [restaurant?.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="animate-pulse">
          <div className="h-screen bg-gray-900"></div>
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

  if (error || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">{t("common.restaurantNotFound")}</h1>
          <p className="text-gray-400 mb-4">{error || t("common.restaurantDataError")}</p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4 bg-primary-500 hover:bg-primary-600 text-black"
          >
            {t("common.tryAgain")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Google Analytics */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-3R1SLWWH83" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-3R1SLWWH83');
        `}
      </Script>

      <div className="min-h-screen bg-black">
        {/* Hero Section */}
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed"
            style={{
              backgroundImage: `url("${restaurant.cover_image_url || "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"}")`,
            }}
          >
            <div className="absolute inset-0 bg-black/70"></div>
          </div>

          {/* Floating Today's Special/Offers Sticker */}
          {!loadingSpecial && (hasOffers || dailySpecial) && (
            <Dialog>
              <DialogTrigger asChild>
                <div className="absolute top-8 right-0 z-20 cursor-pointer group animate-bounce hover:animate-none">
                  <div className="relative">
                    {/* Main Sticker */}
                    <div className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 rounded-full w-28 h-28 flex flex-col items-center justify-center shadow-2xl border-4 border-white/20 backdrop-blur-sm transform group-hover:scale-110 transition-all duration-300 group-hover:rotate-12">
                      <div className="text-center">
                        <div className="text-xs font-bold text-black uppercase tracking-wider mb-1">
                          {hasOffers ? t("restaurant.special") : t("restaurant.todays")}
                        </div>
                        <div className="text-sm font-black text-black uppercase tracking-wide leading-none">
                          {hasOffers ? t("restaurant.offers") : t("restaurant.special")}
                        </div>
                        <Sparkles className="w-4 h-4 text-black mx-auto mt-1 animate-pulse" />
                      </div>
                    </div>
                    
                    {/* Glow Effect */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 opacity-30 blur-lg scale-125 group-hover:opacity-50 transition-opacity duration-300"></div>
                    
                    {/* Sparkle Decorations */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-300 rounded-full opacity-80 animate-ping"></div>
                    <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-orange-400 rounded-full opacity-60 animate-pulse"></div>
                    
                    {/* Ribbon Banner */}
                    <div className="absolute -top-3 text-center left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
                      {hasOffers && offers.length > 1 ? `${offers.length} ${t("restaurant.offersCount")}` : t("restaurant.new")}
                    </div>
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden p-0">
                <DialogHeader className="p-6 pb-0">
                  <DialogTitle className="text-3xl font-serif text-center text-primary-500">
                    {hasOffers ? t("restaurant.specialOffers") : t("restaurant.todaysSpecial")}
                  </DialogTitle>
                </DialogHeader>
                <div className="p-6 pt-2">
                  {hasOffers ? (
                    <OffersCarousel offers={offers} language={language} />
                  ) : (
                    dailySpecial && (
                      <div className="relative w-full h-[70vh] overflow-hidden rounded-lg shadow-2xl bg-black/5">
                        <Image
                          src={dailySpecial.image_url}
                          alt={t("restaurant.todaysSpecialAlt")}
                          fill
                          className="object-contain transition-transform duration-300 hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 80vw"
                          priority
                        />
                        <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg px-4 py-2">
                          <p className="text-white text-sm">
                            {t("restaurant.specialOfDay")} • {new Date(dailySpecial.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}

          <div className="relative z-10 text-center text-white px-4 max-w-5xl mx-auto">
            <div className="mb-8">
              <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
              <span className="text-primary-500 text-sm uppercase tracking-[0.3em] font-medium">
                {t("hero.welcome")}
              </span>
              <div className="w-24 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <h1 className="text-6xl md:text-8xl font-serif font-light mb-8 leading-none">
              {restaurant.name}
              <span className="block text-primary-500 italic text-4xl md:text-5xl mt-4">{t("hero.tagline")}</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 font-light max-w-3xl mx-auto leading-relaxed mb-12">
              {getLocalizedText(
                restaurant.description || "Experience culinary excellence in an atmosphere of refined elegance",
                restaurant.description_de,
                language,
              )}
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              <Button
                asChild
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-12 py-4 transition-all duration-300 hover:shadow-lg uppercase tracking-wider"
              >
                <Link href="/menu">
                  {t("hero.viewMenu")}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent px-12 py-4 transition-all duration-300 uppercase tracking-wider"
              >
                <Link href="/contact">{t("hero.makeReservation")}</Link>
              </Button>
            </div>

            {/* Restaurant Info */}
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm uppercase tracking-widest">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-primary-500" />
                <span>{restaurant.city}</span>
              </div>
              <div className="w-px h-6 bg-primary-500/30"></div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-primary-500" />
                <span>{t("contact.daily")}</span>
              </div>
              <div className="w-px h-6 bg-primary-500/30"></div>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-primary-500" />
                <span>{t("about.fineDining")}</span>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
            <div className="w-6 h-10 border-2 border-primary-500 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-primary-500 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="py-24 bg-black">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="w-16 h-px bg-primary-500 mb-6"></div>
                <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 leading-tight">
                  {t("about.ourStoryTitle")}
                  <span className="block text-primary-500 italic">{t("about.culinaryExcellence")}</span>
                </h2>
                <p className="text-gray-300 mb-6 leading-relaxed text-lg">
                  {t("about.storyParagraph1").replace("{restaurantName}", restaurant.name)}
                </p>
                <p className="text-gray-300 mb-8 leading-relaxed">{t("about.storyParagraph2")}</p>

                <Button
                  asChild
                  className="bg-transparent border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black px-8 py-3 transition-all duration-300 uppercase tracking-wider"
                >
                  <Link href="/about">{t("nav.about")}</Link>
                </Button>
              </div>
              <div className="relative">
                <div className="aspect-square relative overflow-hidden">
                  <Image
                    src={
                      restaurant.logo_url ||
                      "https://images.unsplash.com/photo-1600891964092-4316c288032e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg"
                    }
                    alt={`${restaurant.name} logo`}
                    fill
                    className="object-contain"
                  />
                  <div className="absolute inset-0 bg-black/20"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chef's Signature Dishes */}
        <section className="py-24 bg-primary-500/5 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="w-16 h-px bg-primary-500 mx-auto mb-6"></div>
              <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 leading-tight">
                {t("restaurant.chefSignature")}
                <span className="block text-primary-500 italic">{t("restaurant.dishes")}</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                {t("restaurant.chefSignatureDesc")}
              </p>
              <div className="w-16 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            {loadingMenu ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">{t("restaurant.loadingFeaturedDishes")}</p>
              </div>
            ) : menuError ? (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <p className="text-red-400 mb-2">{t("restaurant.errorLoadingMenu")}</p>
                <p className="text-gray-500 text-sm">{menuError}</p>
              </div>
            ) : featuredItems.length > 0 ? (
              <div className="space-y-0">
                {featuredItems.map((item) => (
                  <FeaturedMenuItemRow key={item.id} item={item} language={language} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ChefHat className="h-16 w-16 text-primary-500/50 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">{t("restaurant.noFeaturedDishes")}</p>
              </div>
            )}

            <div className="text-center mt-12">
              <Button
                asChild
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-12 py-4 transition-all duration-300 hover:shadow-lg uppercase tracking-wider"
              >
                <Link href="/menu">
                  {t("restaurant.viewFullMenu")}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section className="py-24 bg-black border-t border-primary-500/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="w-16 h-px bg-primary-500 mx-auto mb-6"></div>
              <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 leading-tight">
                {t("about.experienceTitle")}
                <span className="block text-primary-500 italic">{t("about.excellence")}</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">{t("about.experienceDesc")}</p>
              <div className="w-16 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="bg-gray-900/50 border-primary-500/20 hover:border-primary-500/40 transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ChefHat className="h-8 w-8 text-primary-500" />
                  </div>
                  <h3 className="text-xl font-serif font-light text-white mb-4">{t("about.expertChefs")}</h3>
                  <p className="text-gray-400 leading-relaxed">{t("about.expertChefsDesc")}</p>
                </CardContent>
              </Card>

              <Card className="bg-gray-900/50 border-primary-500/20 hover:border-primary-500/40 transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Wine className="h-8 w-8 text-primary-500" />
                  </div>
                  <h3 className="text-xl font-serif font-light text-white mb-4">{t("about.freshIngredients")}</h3>
                  <p className="text-gray-400 leading-relaxed">{t("about.freshIngredientsDesc")}</p>
                </CardContent>
              </Card>

              <Card className="bg-gray-900/50 border-primary-500/20 hover:border-primary-500/40 transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="h-8 w-8 text-primary-500" />
                  </div>
                  <h3 className="text-xl font-serif font-light text-white mb-4">{t("about.exceptionalService")}</h3>
                  <p className="text-gray-400 leading-relaxed">{t("about.exceptionalServiceDesc")}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Contact CTA Section */}
        <section className="py-24 bg-primary-500/5 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-serif font-light text-white mb-6 leading-tight">
              {t("home.readyToDine")}
              <span className="block text-primary-500 italic">{t("contact.whyChooseUs")}</span>
            </h2>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">{t("home.readyToDineDesc")}</p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <Button
                asChild
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-12 py-4 transition-all duration-300 hover:shadow-lg uppercase tracking-wider"
              >
                <Link href="/contact">
                  {t("contact.makeReservation")}
                  <Calendar className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent px-12 py-4 transition-all duration-300 uppercase tracking-wider"
              >
                <Link href="/contact">
                  {t("contact.title")}
                  <Phone className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>

            {/* Quick Contact Info */}
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-400">
              {restaurant.phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-primary-500" />
                  <span>{restaurant.phone}</span>
                </div>
              )}
              {restaurant.email && (
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-primary-500" />
                  <span>{restaurant.email}</span>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-primary-500" />
                <span>{restaurant.address || restaurant.city}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

// Featured Menu Item Row Component - Updated to use German translations
function FeaturedMenuItemRow({
  item,
  language,
}: {
  item: MenuItem
  language: string
}) {
  const { t } = useLanguage()
  
  // Use German translations when language is 'de'
  const itemName = language === "de" && item.name_de ? item.name_de : item.name
  const itemDescription = language === "de" && item.description_de ? item.description_de : item.description

  // Safely handle ingredients with comprehensive null checks - prioritize German when available
  const ingredients =
    language === "de" && item.ingredients_de && Array.isArray(item.ingredients_de) && item.ingredients_de.length > 0
      ? item.ingredients_de.filter((ing) => ing && typeof ing === "string")
      : item.ingredients && Array.isArray(item.ingredients)
        ? item.ingredients.filter((ing) => ing && typeof ing === "string")
        : []

  const formattedIngredients = ingredients.length > 0 ? ingredients.slice(0, 5).join(" • ") : ""

  // Safely handle allergens
  const safeAllergens = processAllergens(item.allergens)

  return (
    <div className="border-b border-primary-500/10 py-6 hover:bg-primary-500/5 transition-all duration-300 last:border-b-0">
      <div className="flex justify-between items-start gap-6">
        {/* Menu Item Image */}
        {item.image_url && (
          <div className="flex-shrink-0">
            <div className="w-24 h-24 relative overflow-hidden rounded-lg border border-primary-500/20">
              <Image
                src={item.image_url || "/placeholder.svg"}
                alt={itemName || "Menu item"}
                fill
                className="object-cover transition-transform duration-300 hover:scale-110"
                sizes="96px"
              />
            </div>
          </div>
        )}

        <div className="flex-1 pr-8">
          <div className="flex items-center space-x-4 mb-2">
            <h3 className="text-2xl font-serif font-light text-white">{itemName || t("restaurant.untitledDish")}</h3>

            {/* Dietary Icons */}
            <div className="flex space-x-2">
              <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/30 text-xs">
                <Star className="h-3 w-3 mr-1" />
                {t("restaurant.featured")}
              </Badge>
              {item.is_vegetarian && (
                <div className="w-5 h-5 border border-green-500 bg-green-500 flex items-center justify-center rounded-full">
                  <Leaf className="w-3 h-3 text-white" />
                </div>
              )}
              {item.is_non_veg && (
                <div className="w-5 h-5 border border-red-500 bg-red-500 flex items-center justify-center rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
              {item.is_gluten_free && (
                <div className="w-5 h-5 border border-blue-500 bg-blue-500 flex items-center justify-center rounded-full">
                  <Wheat className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex-1 border-b border-dotted border-primary-500/30 mx-4"></div>
            <div className="text-right">
              <div className="text-3xl font-serif font-light text-primary-500 mb-1">{formatPrice(item.price)}</div>
            </div>
          </div>

          <p className="text-gray-300 mb-3 leading-relaxed text-lg">{itemDescription || t("restaurant.noDescriptionAvailable")}</p>

          {/* Ingredients */}
          {formattedIngredients && (
            <div className="flex items-start gap-3 mb-3">
              <ChefHat className="h-5 w-5 text-primary-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-400 italic leading-relaxed">
                {formattedIngredients}
                {ingredients.length > 5 && " • ..."}
              </p>
            </div>
          )}

          {/* Allergens */}
          {safeAllergens.length > 0 && (
            <div className="text-xs text-gray-500 uppercase tracking-wider">{t("restaurant.allergens")} {safeAllergens.join(", ")}</div>
          )}
        </div>
      </div>
    </div>
  )
}

// Offers Carousel Component
function OffersCarousel({ offers, language }: { offers: Offer[]; language: string }) {
  const { t } = useLanguage()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || offers.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % offers.length)
    }, 4000) // Change image every 4 seconds

    return () => clearInterval(interval)
  }, [offers.length, isAutoPlaying])

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % offers.length)
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + offers.length) % offers.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  if (offers.length === 0) return null

  const currentOffer = offers[currentIndex]
  const offerTitle = language === "de" && currentOffer.title_de ? currentOffer.title_de : currentOffer.title
  const offerDescription = language === "de" && currentOffer.description_de ? currentOffer.description_de : currentOffer.description

  return (
    <div 
      className="relative w-full h-[70vh] overflow-hidden rounded-lg shadow-2xl bg-black/5"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Main Image */}
      <Image
        src={currentOffer.image_url}
        alt={offerTitle || `Offer ${currentIndex + 1}`}
        fill
        className="object-contain transition-all duration-500 ease-in-out"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 80vw"
        priority
      />

      {/* Navigation Arrows */}
      {offers.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full transition-all duration-200 hover:scale-110 z-10"
            aria-label={t("restaurant.previousOffer")}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full transition-all duration-200 hover:scale-110 z-10"
            aria-label={t("restaurant.nextOffer")}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {offers.length > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
          {offers.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentIndex 
                  ? 'bg-primary-500 scale-125' 
                  : 'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={t("restaurant.goToOffer").replace("{number}", (index + 1).toString())}
            />
          ))}
        </div>
      )}

      {/* Offer Info */}
      <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-lg p-4 z-10">
        <div className="text-white">
          {offerTitle && (
            <h3 className="text-lg font-semibold mb-1">{offerTitle}</h3>
          )}
          {offerDescription && (
            <p className="text-sm text-gray-200 mb-2">{offerDescription}</p>
          )}
          <div className="flex justify-between items-center">
            <p className="text-xs text-gray-300">
              {t("restaurant.offerCount").replace("{current}", (currentIndex + 1).toString()).replace("{total}", offers.length.toString())} • {new Date(currentOffer.created_at).toLocaleDateString()}
            </p>
            {offers.length > 1 && (
              <div className="flex items-center space-x-1 text-xs text-gray-300">
                <div className={`w-2 h-2 rounded-full ${isAutoPlaying ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                <span>{isAutoPlaying ? t("restaurant.auto") : t("restaurant.manual")}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
