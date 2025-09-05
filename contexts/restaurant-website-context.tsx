"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"

interface RestaurantWebsiteData {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  city?: string
  postal_code?: string
  country: string
  subdomain: string
  description?: string
  logo_url?: string
  primary_color: string
  secondary_color: string
  business_hours?: any
  social_media?: any
  gallery_images?: string[]
  menu_categories?: any[]
  menu_items?: any[]
}

interface RestaurantWebsiteContextType {
  restaurant: RestaurantWebsiteData | null
  loading: boolean
  error: string | null
  fetchRestaurantData: (subdomain: string) => Promise<void>
}

const RestaurantWebsiteContext = createContext<RestaurantWebsiteContextType | undefined>(undefined)

export function RestaurantWebsiteProvider({ children }: { children: React.ReactNode }) {
  const [restaurant, setRestaurant] = useState<RestaurantWebsiteData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRestaurantData = useCallback(
    async (subdomain: string) => {
      if (loading) return // Prevent multiple simultaneous calls

      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/restaurant-website/${subdomain}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Restaurant not found")
          }
          throw new Error("Failed to load restaurant data")
        }

        const data = await response.json()
        setRestaurant(data)
      } catch (err) {
        console.error("Error fetching restaurant data:", err)
        setError(err instanceof Error ? err.message : "Failed to load restaurant data")
      } finally {
        setLoading(false)
      }
    },
    [loading],
  )

  return (
    <RestaurantWebsiteContext.Provider value={{ restaurant, loading, error, fetchRestaurantData }}>
      {children}
    </RestaurantWebsiteContext.Provider>
  )
}

export function useRestaurantWebsite() {
  const context = useContext(RestaurantWebsiteContext)
  if (context === undefined) {
    throw new Error("useRestaurantWebsite must be used within a RestaurantWebsiteProvider")
  }
  return context
}
