"use client"

import type React from "react"
import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Leaf, Star, ChefHat, Search, Wheat, Clock, Users, Coffee, Wine, Utensils, X, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { useParams } from "next/navigation"
import Script from "next/script"

interface MenuItem {
  id: string
  category_id: string
  name: string
  name_de?: string
  description: string
  description_de?: string
  price: number
  vat_rate: number
  image_url?: string
  ingredients?: string[]
  ingredients_de?: string[]
  allergens?: string[]
  dietary_restrictions?: string[]
  is_vegetarian: boolean
  is_vegan: boolean
  is_gluten_free: boolean
  is_non_veg: boolean
  alcohol_content?: number
  serving_size?: string
  calories?: number
  is_available: boolean
  is_featured: boolean
  display_order: number
}

interface MenuCategory {
  id: string
  name: string
  name_de?: string
  description?: string
  description_de?: string
  category_type: string
  display_order: number
  is_active: boolean
  items?: MenuItem[]
}

// Get category icon
const getCategoryIcon = (categoryName: string) => {
  const categoryKey = categoryName.toLowerCase()
  if (categoryKey.includes("coffee") || categoryKey.includes("beverage")) return Coffee
  if (categoryKey.includes("wine") || categoryKey.includes("drink")) return Wine
  if (categoryKey.includes("dessert")) return ChefHat
  return Utensils
}

// Allergen translations mapping
const ALLERGEN_TRANSLATIONS = {
  glutenhaltige: {
    en: "Gluten",
    de: "Glutenhaltige Getreide"
  },
  krebstiere: {
    en: "Crustaceans",
    de: "Krebstiere"
  },
  eier: {
    en: "Eggs",
    de: "Eier"
  },
  fisch: {
    en: "Fish",
    de: "Fisch"
  },
  erdnusse: {
    en: "Peanuts",
    de: "Erdnüsse"
  },
  sojabohnen: {
    en: "Soybeans",
    de: "Sojabohnen"
  },
  milch: {
    en: "Milk",
    de: "Milch"
  },
  schalenfruchte: {
    en: "Tree Nuts",
    de: "Schalenfrüchte"
  },
  sellerie: {
    en: "Celery",
    de: "Sellerie"
  },
  senf: {
    en: "Mustard",
    de: "Senf"
  },
  sesam: {
    en: "Sesame",
    de: "Sesam"
  },
  schwefeloxid_sulfite: {
    en: "Sulphur Dioxide/Sulphites",
    de: "Schwefeloxid/Sulfite"
  },
  lupinen: {
    en: "Lupin",
    de: "Lupinen"
  },
  weichtiere: {
    en: "Molluscs",
    de: "Weichtiere"
  },
  farbstoffe: {
    en: "Colorants",
    de: "Farbstoffe"
  },
  konservierungsstoffe: {
    en: "Preservatives",
    de: "Konservierungsstoffe"
  },
  antioxidationsmittel: {
    en: "Antioxidants",
    de: "Antioxidationsmittel"
  },
  zitronensaure: {
    en: "Citric Acid",
    de: "Zitronensäure"
  },
  lecithin: {
    en: "Lecithin",
    de: "Lecithin"
  },
  phosphat: {
    en: "Phosphate",
    de: "Phosphat"
  },
  nitripokelsalz: {
    en: "Nitrite Curing Salt",
    de: "Nitripökelsalz"
  },
  milcheiweiss: {
    en: "Milk Protein",
    de: "Milcheiweiß"
  },
  koffein: {
    en: "Caffeine",
    de: "Koffein"
  },
  chinin: {
    en: "Quinine",
    de: "Chinin"
  },
  sussstoff: {
    en: "Sweetener",
    de: "Süßstoff"
  },
  phenylalaninquelle: {
    en: "Phenylalanine Source",
    de: "Phenylalaninquelle"
  },
  gewachst: {
    en: "Waxed",
    de: "Gewachst"
  },
  taurin: {
    en: "Taurine",
    de: "Taurin"
  },
  sulfite: {
    en: "Sulphites",
    de: "Sulfite"
  },
  natriumnitrat: {
    en: "Sodium Nitrate",
    de: "Natriumnitrat"
  },
  sauerungsmittel: {
    en: "Acidulant",
    de: "Säuerungsmittel"
  },
  stabilisator: {
    en: "Stabilizer",
    de: "Stabilisator"
  },
  laktose: {
    en: "Lactose",
    de: "Laktose"
  },
  geschmacksverstarker: {
    en: "Flavor Enhancer",
    de: "Geschmacksverstärker"
  }
}

export default function MenuPage() {
  const { restaurant, loading } = useRestaurantWebsite()
  const params = useParams()
  const subdomain = params.subdomain as string
  const { language } = useLanguage()
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [error, setError] = useState("")
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuContentRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // Helper function to safely convert to string
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return ""
    if (typeof value === "string") return value
    if (typeof value === "number") return value.toString()
    if (typeof value === "boolean") return value.toString()
    return String(value)
  }

  // Helper function to get localized text with null safety - Updated for German translations
  const getLocalizedText = (englishText: string | null | undefined, germanText?: string | null | undefined) => {
    // Ensure we always return a string
    const safeEnglishText = safeString(englishText)
    const safeGermanText = safeString(germanText)

    // Prioritize German text when language is 'de' and German text is available
    if (language === "de" && safeGermanText && typeof safeGermanText === "string" && safeGermanText.trim() !== "") {
      return safeGermanText
    }
    return safeEnglishText
  }

  // Helper function to translate allergens based on current language
  const translateAllergen = (allergenKey: string, currentLanguage: string) => {
    const allergenTranslation = ALLERGEN_TRANSLATIONS[allergenKey as keyof typeof ALLERGEN_TRANSLATIONS]
    if (allergenTranslation) {
      return currentLanguage === "de" ? allergenTranslation.de : allergenTranslation.en
    }
    // Fallback to the original key if no translation found
    return allergenKey
  }

  // Helper function to translate allergens array
  const translateAllergensArray = (allergens: string[], currentLanguage: string) => {
    return allergens.map(allergen => translateAllergen(allergen, currentLanguage))
  }

  // Fetch menu data
  useEffect(() => {
    const fetchMenuData = async () => {
      if (!subdomain) {
        setError("No subdomain provided")
        setLoadingMenu(false)
        return
      }

      try {
        console.log("Fetching menu for subdomain:", subdomain)
        setLoadingMenu(true)
        setError("")

        // Try the restaurant-specific menu API first
        const response = await fetch(`/api/restaurant-menu/${subdomain}`)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        console.log("Menu API response:", data)

        // Store debug info
        setDebugInfo(data)

        // Handle both success/error format and direct data format
        if (data.success === false) {
          throw new Error(data.error || "Failed to fetch menu data")
        }

        // Extract menu data - handle multiple possible structures
        const menuItemsData = data.menuItems || data.items || []
        const categoriesData = data.categories || []
        const groupedData = data.data || []

        console.log("Extracted data:", {
          menuItems: menuItemsData.length,
          categories: categoriesData.length,
          groupedData: groupedData.length,
        })

        // If we have grouped data, extract items from it
        if (groupedData.length > 0) {
          const allItems: MenuItem[] = []
          const allCategories: MenuCategory[] = []

          groupedData.forEach((categoryGroup: any) => {
            allCategories.push({
              id: categoryGroup.id,
              name: categoryGroup.name,
              name_de: categoryGroup.name_de,
              description: categoryGroup.description,
              description_de: categoryGroup.description_de,
              category_type: categoryGroup.category_type,
              display_order: categoryGroup.display_order,
              is_active: categoryGroup.is_active,
            })

            if (categoryGroup.items && Array.isArray(categoryGroup.items)) {
              allItems.push(...categoryGroup.items)
            }
          })

          setCategories(allCategories)
          setMenuItems(allItems)
        } else {
          // Fallback to separate arrays
          setMenuItems(menuItemsData)
          setCategories(categoriesData)
        }

        console.log("Final state:", {
          menuItems: menuItemsData.length,
          categories: categoriesData.length,
        })
      } catch (err) {
        console.error("Error fetching menu data:", err)
        setError(err instanceof Error ? err.message : "Failed to load menu")
      } finally {
        setLoadingMenu(false)
      }
    }

    fetchMenuData()
  }, [subdomain])

  // Focus search input when search opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isSearchOpen])

  const scrollToTop = () => {
    menuRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // Scroll to specific category
  const scrollToCategory = (categoryId: string) => {
    if (categoryId === "all") {
      // Scroll to the menu content section (where all categories are displayed)
      if (menuContentRef.current) {
        menuContentRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
          inline: "nearest",
        })
        // Add a small offset to account for fixed header
        setTimeout(() => {
          window.scrollBy(0, -120)
        }, 500)
      }
    } else {
      // Scroll to specific category
      const categoryElement = categoryRefs.current[categoryId]
      if (categoryElement) {
        categoryElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
          inline: "nearest",
        })
        // Add a small offset to account for fixed header
        setTimeout(() => {
          window.scrollBy(0, -120)
        }, 500)
      }
    }
  }

  // Handle search
  const handleSearch = (value: string) => {
    setSearchTerm(value)
    console.log("Searching for:", value)
  }

  // Clear search
  const clearSearch = () => {
    setSearchTerm("")
    setIsSearchOpen(false)
  }

  // Toggle search
  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen)
    if (isSearchOpen) {
      setSearchTerm("")
    }
  }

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

  // Filter menu items with improved search and null safety - Updated for German translations
  const filteredItems = menuItems.filter((item) => {
    try {
      // Get localized text for both English and German
      const itemName = getLocalizedText(item.name, item.name_de).toLowerCase()
      const itemDescription = getLocalizedText(item.description, item.description_de).toLowerCase()

      // Also search in both English and German versions
      const englishName = safeString(item.name).toLowerCase()
      const germanName = safeString(item.name_de).toLowerCase()
      const englishDescription = safeString(item.description).toLowerCase()
      const germanDescription = safeString(item.description_de).toLowerCase()

      // Safely handle ingredients arrays for both languages
      const ingredients =
        item.ingredients && Array.isArray(item.ingredients)
          ? item.ingredients
              .filter((ing) => ing && typeof ing === "string")
              .join(" ")
              .toLowerCase()
          : ""
      const ingredientsDE =
        item.ingredients_de && Array.isArray(item.ingredients_de)
          ? item.ingredients_de
              .filter((ing) => ing && typeof ing === "string")
              .join(" ")
              .toLowerCase()
          : ""

      const searchLower = safeString(searchTerm).toLowerCase().trim()

      const matchesSearch =
        searchTerm === "" ||
        itemName.includes(searchLower) ||
        itemDescription.includes(searchLower) ||
        englishName.includes(searchLower) ||
        germanName.includes(searchLower) ||
        englishDescription.includes(searchLower) ||
        germanDescription.includes(searchLower) ||
        ingredients.includes(searchLower) ||
        ingredientsDE.includes(searchLower)

      const matchesCategory = selectedCategory === "all" || item.category_id === selectedCategory

      return matchesSearch && matchesCategory && item.is_available
    } catch (error) {
      console.warn("Error filtering menu item:", item.id, error)
      return false
    }
  })

  // Group items by category for display
  const groupedItems = categories.reduce(
    (acc, category) => {
      const categoryItems = filteredItems.filter((item) => item.category_id === category.id)
      if (categoryItems.length > 0) {
        categoryItems.sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
        acc[category.id] = {
          category,
          items: categoryItems,
        }
      }
      return acc
    },
    {} as Record<string, { category: MenuCategory; items: MenuItem[] }>,
  )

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

      <div className="min-h-screen bg-black" ref={menuRef}>
        {/* Hero Section */}
        <div className="relative h-screen flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed"
            style={{
              backgroundImage: `url("${restaurant.cover_image_url || "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"}")`,
            }}
          >
            <div className="absolute inset-0 bg-black/80"></div>
          </div>

          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
              <span className="text-primary-500 text-sm uppercase tracking-[0.3em] font-medium">Our Menu</span>
              <div className="w-24 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <h1 className="text-6xl md:text-8xl font-serif font-light mb-8 leading-none">
              Culinary
              <span className="block text-primary-500 italic">Excellence</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed mb-12">
              Discover our carefully crafted dishes made with the finest ingredients and passion for perfection
            </p>

            <div className="flex items-center justify-center space-x-8 text-sm uppercase tracking-widest">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-primary-500" />
                <span>Fresh Daily</span>
              </div>
              <div className="w-px h-6 bg-primary-500/30"></div>
              <div className="flex items-center space-x-2">
                <ChefHat className="w-4 h-4 text-primary-500" />
                <span>Chef's Special</span>
              </div>
              <div className="w-px h-6 bg-primary-500/30"></div>
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-primary-500" />
                <span>Fine Dining</span>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
            <div className="w-6 h-10 border-2 border-primary-500 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-primary-500 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="bg-black py-16 border-t border-primary-500/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="w-16 h-px bg-primary-500 mx-auto mb-4"></div>
              <h2 className="text-3xl font-serif font-light text-white mb-4">Browse Our Menu</h2>
              <div className="w-16 h-px bg-primary-500 mx-auto"></div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 items-center justify-center">
              {/* Search Section */}
              <div className="flex items-center gap-4">
                {/* Search Toggle Button */}
                <button
                  onClick={toggleSearch}
                  className={`p-3 border-2 transition-all duration-300 uppercase tracking-wider text-sm font-medium ${
                    isSearchOpen || searchTerm
                      ? "border-primary-500 bg-primary-500 text-black"
                      : "border-primary-500/30 text-primary-500 hover:border-primary-500"
                  }`}
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Search Input - Expandable */}
                <div
                  className={`transition-all duration-500 ease-in-out overflow-hidden ${
                    isSearchOpen ? "w-80 opacity-100" : "w-0 opacity-0"
                  }`}
                >
                  <div className="relative">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search dishes, ingredients..."
                      value={searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full px-6 py-4 bg-transparent border-2 border-primary-500/30 focus:border-primary-500 text-white placeholder-gray-400 uppercase tracking-wider transition-all duration-300 text-sm"
                    />
                    {searchTerm && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary-500 hover:text-primary-400 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={() => {
                    setSelectedCategory("all")
                    scrollToCategory("all")
                  }}
                  className={`px-8 py-3 border-2 transition-all duration-300 uppercase tracking-wider text-sm font-medium ${
                    selectedCategory === "all"
                      ? "border-primary-500 bg-primary-500 text-black"
                      : "border-primary-500/30 text-primary-500 hover:border-primary-500"
                  }`}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      setSelectedCategory(category.id)
                      scrollToCategory(category.id)
                    }}
                    className={`px-8 py-3 border-2 transition-all duration-300 uppercase tracking-wider text-sm font-medium ${
                      selectedCategory === category.id
                        ? "border-primary-500 bg-primary-500 text-black"
                        : "border-primary-500/30 text-primary-500 hover:border-primary-500"
                    }`}
                  >
                    {getLocalizedText(category.name, category.name_de)}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Results Info */}
            {searchTerm && (
              <div className="text-center mt-8">
                <p className="text-gray-400 text-sm">
                  {filteredItems.length > 0
                    ? `Found ${filteredItems.length} dish${filteredItems.length === 1 ? "" : "es"} matching "${searchTerm}"`
                    : `No dishes found matching "${searchTerm}"`}
                </p>
                {filteredItems.length === 0 && (
                  <button
                    onClick={clearSearch}
                    className="mt-2 text-primary-500 hover:text-primary-400 text-sm underline"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Menu Content */}
        <section className="py-24 bg-black" ref={menuContentRef} id="menu-content">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {loadingMenu ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <p className="text-primary-500 uppercase tracking-wider">Loading Menu...</p>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
                <h3 className="text-2xl font-serif text-white mb-4">Error Loading Menu</h3>
                <p className="text-gray-400 max-w-md mx-auto mb-6">{error}</p>

                {/* Debug Information */}
                {debugInfo && (
                  <div className="bg-gray-900 rounded-lg p-4 max-w-2xl mx-auto text-left">
                    <h4 className="text-white font-semibold mb-2">Debug Information:</h4>
                    <div className="text-sm text-gray-300 space-y-1">
                      <p>Subdomain: {subdomain}</p>
                      <p>Restaurant ID: {debugInfo.restaurant?.id || "Not found"}</p>
                      <p>Categories: {debugInfo.categories?.length || 0}</p>
                      <p>Menu Items: {debugInfo.menuItems?.length || 0}</p>
                      <p>API Success: {debugInfo.success ? "Yes" : "No"}</p>
                      {debugInfo.stats && (
                        <div className="mt-2">
                          <p>Stats:</p>
                          <ul className="ml-4 text-xs">
                            <li>Total Categories: {debugInfo.stats.totalCategories}</li>
                            <li>Active Categories: {debugInfo.stats.activeCategories}</li>
                            <li>Total Items: {debugInfo.stats.totalItems}</li>
                            <li>Available Items: {debugInfo.stats.availableItems}</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Button
                  onClick={() => window.location.reload()}
                  className="mt-6 bg-primary-500 hover:bg-primary-600 text-black"
                >
                  Try Again
                </Button>
              </div>
            ) : Object.keys(groupedItems).length === 0 ? (
              <div className="text-center py-20">
                <ChefHat className="h-16 w-16 text-primary-500/50 mx-auto mb-6" />
                <h3 className="text-2xl font-serif text-white mb-4">
                  {searchTerm || selectedCategory !== "all" ? "No dishes found" : "Menu Coming Soon"}
                </h3>
                <p className="text-gray-400 max-w-md mx-auto mb-6">
                  {searchTerm || selectedCategory !== "all"
                    ? "Try adjusting your search or filter to find what you're looking for."
                    : "We're working on something delicious. Our menu will be available soon."}
                </p>

                {/* Debug Information for empty menu */}
                <div className="bg-gray-900 rounded-lg p-4 max-w-2xl mx-auto text-left">
                  <h4 className="text-white font-semibold mb-2">Debug Information:</h4>
                  <div className="text-sm text-gray-300 space-y-1">
                    <p>Subdomain: {subdomain}</p>
                    <p>Restaurant: {restaurant?.name || "Not found"}</p>
                    <p>Total menu items loaded: {menuItems.length}</p>
                    <p>Total categories loaded: {categories.length}</p>
                    <p>Filtered items: {filteredItems.length}</p>
                    <p>Grouped categories: {Object.keys(groupedItems).length}</p>
                    <p>Selected category: {selectedCategory}</p>
                    <p>Search term: "{searchTerm}"</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-20">
                {Object.entries(groupedItems).map(([categoryId, { category, items }]) => (
                  <CategorySection
                    key={categoryId}
                    category={category}
                    items={items}
                    getLocalizedText={getLocalizedText}
                    translateAllergensArray={translateAllergensArray}
                    scrollToTop={scrollToTop}
                    searchTerm={searchTerm}
                    categoryRefs={categoryRefs}
                    language={language}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-primary-500/5 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-24 h-px bg-primary-500 mx-auto mb-8"></div>
            <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 leading-tight">
              Ready to Experience
              <span className="block text-primary-500 italic">Fine Dining?</span>
            </h2>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              Reserve your table today and let our culinary team create an unforgettable dining experience for you
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button
                asChild
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-12 py-4 transition-all duration-300 hover:shadow-lg uppercase tracking-wider border-2 border-primary-500"
              >
                <Link href={`/r/${restaurant.subdomain}/contact`}>Make Reservation</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent px-12 py-4 transition-all duration-300 uppercase tracking-wider"
              >
                <Link href={`/r/${restaurant.subdomain}`}>Back to Home</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

// Category Section Component - Updated for German translations
function CategorySection({
  category,
  items,
  getLocalizedText,
  translateAllergensArray,
  scrollToTop,
  searchTerm,
  categoryRefs,
  language,
}: {
  category: MenuCategory
  items: MenuItem[]
  getLocalizedText: (english: string | null | undefined, german?: string | null) => string
  translateAllergensArray: (allergens: string[], currentLanguage: string) => string[]
  scrollToTop: () => void
  searchTerm: string
  categoryRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>
  language: string
}) {
  const CategoryIcon = getCategoryIcon(category.name)

  return (
    <div
      ref={(el) => {
        categoryRefs.current[category.id] = el
      }}
      id={`category-${category.id}`}
    >
      {/* Category Header */}
      <div className="text-center mb-12">
        <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
        <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-4">
          {getLocalizedText(category.name, category.name_de)}
          {searchTerm && (
            <span className="block text-lg text-gray-400 font-normal mt-2">
              {items.length} item{items.length === 1 ? "" : "s"} found
            </span>
          )}
        </h2>
        {category.description && (
          <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
            {getLocalizedText(category.description, category.description_de)}
          </p>
        )}
        <div className="w-24 h-px bg-primary-500 mx-auto mt-6"></div>
      </div>

      {/* Menu Items List */}
      <div className="space-y-0">
        {items.map((item, index) => (
          <MenuItemRow
            key={item.id}
            item={item}
            getLocalizedText={getLocalizedText}
            translateAllergensArray={translateAllergensArray}
            searchTerm={searchTerm}
            language={language}
          />
        ))}
      </div>
    </div>
  )
}

// Menu Item Row Component - Updated for German translations
function MenuItemRow({
  item,
  getLocalizedText,
  translateAllergensArray,
  searchTerm,
  language,
}: {
  item: MenuItem
  getLocalizedText: (english: string | null | undefined, german?: string | null) => string
  translateAllergensArray: (allergens: string[], currentLanguage: string) => string[]
  searchTerm: string
  language: string
}) {
  // Helper function to safely convert to string
  const safeString = (value: any): string => {
    if (value === null || value === undefined) return ""
    if (typeof value === "string") return value
    if (typeof value === "number") return value.toString()
    if (typeof value === "boolean") return value.toString()
    return String(value)
  }

  // Get localized name and description
  const itemName = getLocalizedText(item.name, item.name_de)
  const itemDescription = getLocalizedText(item.description, item.description_de)

  // Safely handle ingredients with null checks - prioritize German when available
  const ingredients =
    language === "de" && item.ingredients_de && Array.isArray(item.ingredients_de) && item.ingredients_de.length > 0
      ? item.ingredients_de.filter((ing) => ing && typeof ing === "string")
      : item.ingredients && Array.isArray(item.ingredients)
        ? item.ingredients.filter((ing) => ing && typeof ing === "string")
        : []

  // Highlight search terms with null safety
  const highlightText = (text: string | null | undefined, searchTerm: string) => {
    const safeText = safeString(text)
    const safeSearchTerm = safeString(searchTerm)

    if (!safeSearchTerm) return safeText

    try {
      const regex = new RegExp(`(${safeSearchTerm})`, "gi")
      const parts = safeText.split(regex)

      return parts.map((part, index) =>
        regex.test(part) ? (
          <span key={index} className="bg-primary-500/30 text-primary-300 px-1 rounded">
            {part}
          </span>
        ) : (
          part
        ),
      )
    } catch (error) {
      console.warn("Error highlighting text:", error)
      return safeText
    }
  }

  return (
    <div className="border-b border-primary-500/10 py-6 hover:bg-primary-500/5 transition-all duration-300">
      {/* Mobile Layout (sm and below) */}
      <div className="block sm:hidden">
        <div className="flex gap-4">
          {/* Menu Item Image */}
          {item.image_url && (
            <div className="flex-shrink-0">
              <div className="w-20 h-20 relative overflow-hidden rounded-lg border border-primary-500/20">
                <Image
                  src={item.image_url || "/placeholder.svg"}
                  alt={itemName}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-110"
                  sizes="80px"
                />
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Title - Full width on mobile */}
            <h3 className="text-lg font-serif font-light text-white mb-2 leading-tight">
              {highlightText(itemName, searchTerm)}
            </h3>

            {/* Dietary Icons - Below title on mobile */}
            <div className="flex flex-wrap gap-2 mb-3">
              {item.is_featured && (
                <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/30 text-xs">
                  <Star className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              )}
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

            {/* Description */}
            <p className="text-gray-300 mb-3 leading-relaxed text-sm">{highlightText(itemDescription, searchTerm)}</p>

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <p className="text-gray-400 text-xs italic mb-3">
                {highlightText(ingredients.slice(0, 3).join(" • "), searchTerm)}
                {ingredients.length > 3 && " • ..."}
              </p>
            )}

            {/* Allergens */}
            {item.allergens && item.allergens.length > 0 && (
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                {language === "de" ? "Allergene" : "Allergens"}: {translateAllergensArray(item.allergens, language).join(", ")}
              </div>
            )}
          </div>

          {/* Price - Right side on mobile */}
          <div className="flex-shrink-0 text-right">
            <div className="text-xl font-serif font-light text-primary-500">
              €{Number.parseFloat(item.price.toString()).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Layout (sm and above) */}
      <div className="hidden sm:block">
        <div className="flex justify-between items-start gap-6">
          {/* Menu Item Image */}
          {item.image_url && (
            <div className="flex-shrink-0">
              <div className="w-24 h-24 relative overflow-hidden rounded-lg border border-primary-500/20">
                <Image
                  src={item.image_url || "/placeholder.svg"}
                  alt={itemName}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-110"
                  sizes="96px"
                />
              </div>
            </div>
          )}

          <div className="flex-1 pr-8">
            <div className="flex items-center space-x-4 mb-2">
              <h3 className="text-xl font-serif font-light text-white">{highlightText(itemName, searchTerm)}</h3>

              {/* Dietary Icons - Inline on desktop */}
              <div className="flex space-x-2">
                {item.is_featured && (
                  <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/30 text-xs">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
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

            <p className="text-gray-300 mb-3 leading-relaxed text-sm">{highlightText(itemDescription, searchTerm)}</p>

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <p className="text-gray-400 text-xs italic">
                {highlightText(ingredients.slice(0, 5).join(" • "), searchTerm)}
                {ingredients.length > 5 && " • ..."}
              </p>
            )}

            {/* Allergens */}
            {item.allergens && item.allergens.length > 0 && (
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-2">
                {language === "de" ? "Allergene" : "Allergens"}: {translateAllergensArray(item.allergens, language).join(", ")}
              </div>
            )}
          </div>

          {/* Price with dotted line - Desktop only */}
          <div className="text-right flex items-center">
            <div className="flex-1 border-b border-dotted border-primary-500/30 mx-4"></div>
            <div>
              <div className="text-2xl font-serif font-light text-primary-500 mb-1">
                €{Number.parseFloat(item.price.toString()).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
