"use client"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useLanguage } from "@/contexts/language-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Utensils, Leaf, Wheat, MapPin, Phone, Globe } from "lucide-react"

interface Restaurant {
  id: string
  name: string
  description?: string
  address?: string
  phone?: string
  website?: string
  logo_url?: string
  primary_color?: string
  secondary_color?: string
  created_at: string
}

interface Table {
  id: string
  table_number: string
  capacity: number
  restaurant_id: string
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
}

interface MenuItem {
  id: string
  category_id: string
  name: string
  name_de?: string
  description?: string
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

export default function MenuPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { language, setLanguage } = useLanguage()
  const restaurantId = params.restaurantId as string
  const tableId = searchParams.get("table")

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [table, setTable] = useState<Table | null>(null)
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (restaurantId) {
      fetchMenuData()
    }
  }, [restaurantId, tableId])

  const fetchMenuData = async () => {
    try {
      const url = `/api/menu/${restaurantId}${tableId ? `?table=${tableId}` : ""}`
      const response = await fetch(url)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch menu data")
      }

      setRestaurant(data.restaurant)
      setTable(data.table)
      setCategories(data.categories)
      setMenuItems(data.menuItems)
    } catch (err) {
      console.error("Error fetching menu data:", err)
      setError(err instanceof Error ? err.message : "Failed to load menu")
    } finally {
      setLoading(false)
    }
  }

  const getCategoryName = (category: MenuCategory) => {
    return language === "de" && category.name_de ? category.name_de : category.name
  }

  const getCategoryDescription = (category: MenuCategory) => {
    return language === "de" && category.description_de ? category.description_de : category.description
  }

  const getItemName = (item: MenuItem) => {
    return language === "de" && item.name_de ? item.name_de : item.name
  }

  const getItemDescription = (item: MenuItem) => {
    return language === "de" && item.description_de ? item.description_de : item.description
  }

  const getItemIngredients = (item: MenuItem) => {
    return language === "de" && item.ingredients_de && item.ingredients_de.length > 0
      ? item.ingredients_de
      : item.ingredients || []
  }

  // Group menu items by category
  const groupedMenuItems = categories
    .map((category) => ({
      category,
      items: menuItems.filter((item) => item.category_id === category.id),
    }))
    .filter((group) => group.items.length > 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <Utensils className="w-12 h-12 text-neutral-400 mx-auto mb-4 animate-pulse" />
          <p className="text-neutral-600">Loading menu...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-error-600 mb-4">{error}</p>
          <Button onClick={fetchMenuData} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-600">Restaurant not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center overflow-hidden">
                {restaurant.logo_url ? (
                  <img
                    src={restaurant.logo_url || "/placeholder.svg"}
                    alt={`${restaurant.name} logo`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                      target.nextElementSibling?.classList.remove("hidden")
                    }}
                  />
                ) : null}
                <Utensils className={`w-6 h-6 text-neutral-600 ${restaurant.logo_url ? "hidden" : ""}`} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-neutral-900">{restaurant.name}</h1>
                {table && (
                  <p className="text-sm text-neutral-600">
                    Table {table.table_number} • {table.capacity} seats
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant={language === "en" ? "default" : "outline"} size="sm" onClick={() => setLanguage("en")}>
                EN
              </Button>
              <Button variant={language === "de" ? "default" : "outline"} size="sm" onClick={() => setLanguage("de")}>
                DE
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">{language === "de" ? "Speisekarte" : "Menu"}</h2>
          {restaurant.description && <p className="text-neutral-600">{restaurant.description}</p>}
        </div>

        {/* Menu Items by Category */}
        <div className="space-y-8">
          {groupedMenuItems.map(({ category, items }) => (
            <div key={category.id} className="space-y-4">
              {/* Category Header */}
              <div className="border-b pb-3">
                <h3
                  className="text-xl font-semibold text-neutral-900 mb-1"
                  style={{ color: restaurant.primary_color || undefined }}
                >
                  {getCategoryName(category)}
                </h3>
                {getCategoryDescription(category) && (
                  <p className="text-sm text-neutral-600">{getCategoryDescription(category)}</p>
                )}
              </div>

              {/* Category Items */}
              <div className="space-y-3">
                {items.map((item) => {
                  const ingredients = getItemIngredients(item)

                  return (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1 pr-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium text-neutral-900 mb-1">
                                  {getItemName(item)}
                                  {item.is_featured && (
                                    <Badge className="ml-2 bg-warning-100 text-warning-800 text-xs">
                                      {language === "de" ? "Empfehlung" : "Featured"}
                                    </Badge>
                                  )}
                                </h4>
                                {getItemDescription(item) && (
                                  <p className="text-sm text-neutral-600 mb-2">{getItemDescription(item)}</p>
                                )}
                              </div>
                              <div className="text-right ml-4">
                                <p className="font-semibold text-lg text-neutral-900">€{item.price.toFixed(2)}</p>
                                {item.vat_rate && (
                                  <p className="text-xs text-neutral-500">
                                    {language === "de" ? "inkl." : "incl."} {item.vat_rate}%{" "}
                                    {language === "de" ? "MwSt." : "VAT"}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Ingredients */}
                            {ingredients.length > 0 && (
                              <p className="text-sm text-neutral-600 mb-2">
                                <span className="font-medium">{language === "de" ? "Zutaten: " : "Ingredients: "}</span>
                                {ingredients.join(", ")}
                              </p>
                            )}

                            {/* Badges */}
                            <div className="flex flex-wrap gap-1">
                              {item.is_vegetarian && (
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-green-50 text-green-700 border-green-200"
                                >
                                  <Leaf className="w-3 h-3 mr-1" />
                                  {language === "de" ? "Vegetarisch" : "Vegetarian"}
                                </Badge>
                              )}
                              {item.is_vegan && (
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-green-50 text-green-700 border-green-200"
                                >
                                  <Leaf className="w-3 h-3 mr-1" />
                                  {language === "de" ? "Vegan" : "Vegan"}
                                </Badge>
                              )}
                              {item.is_gluten_free && (
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                  <Wheat className="w-3 h-3 mr-1" />
                                  {language === "de" ? "Glutenfrei" : "Gluten Free"}
                                </Badge>
                              )}
                              {item.is_non_veg && (
                                <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200">
                                  🥩 {language === "de" ? "Fleisch" : "Non-Veg"}
                                </Badge>
                              )}
                              {item.serving_size && (
                                <Badge variant="outline" className="text-xs">
                                  {item.serving_size}
                                </Badge>
                              )}
                            </div>

                            {/* Allergens */}
                            {item.allergens && item.allergens.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs text-neutral-500">
                                  <span className="font-medium">
                                    {language === "de" ? "Allergene: " : "Allergens: "}
                                  </span>
                                  {item.allergens.join(", ")}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {groupedMenuItems.length === 0 && (
          <div className="text-center py-12">
            <Utensils className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">
              {language === "de" ? "Keine Menüpunkte verfügbar" : "No menu items available"}
            </h3>
            <p className="text-neutral-600">
              {language === "de"
                ? "Das Menü wird gerade aktualisiert. Bitte versuchen Sie es später erneut."
                : "The menu is being updated. Please try again later."}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center overflow-hidden">
                {restaurant.logo_url ? (
                  <img
                    src={restaurant.logo_url || "/placeholder.svg"}
                    alt={`${restaurant.name} logo`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                      target.nextElementSibling?.classList.remove("hidden")
                    }}
                  />
                ) : null}
                <Utensils className={`w-4 h-4 text-neutral-600 ${restaurant.logo_url ? "hidden" : ""}`} />
              </div>
              <div>
                <p className="font-medium text-neutral-900">{restaurant.name}</p>
                <div className="flex items-center space-x-4 text-sm text-neutral-600">
                  {restaurant.address && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{restaurant.address}</span>
                    </div>
                  )}
                  {restaurant.phone && (
                    <div className="flex items-center space-x-1">
                      <Phone className="w-3 h-3" />
                      <span>{restaurant.phone}</span>
                    </div>
                  )}
                  {restaurant.website && (
                    <div className="flex items-center space-x-1">
                      <Globe className="w-3 h-3" />
                      <a
                        href={restaurant.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {language === "de" ? "Website" : "Website"}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
