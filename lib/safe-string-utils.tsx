import type React from "react"
import { isDevelopment } from "./config"

/**
 * Safe logging that respects environment
 */
export function safeLog(...args: any[]) {
  if (isDevelopment()) {
    console.log(...args)
  }
}

/**
 * Safely converts any value to a string, handling null/undefined cases
 */
export function safeString(value: any): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "string") return value
  if (typeof value === "number") return value.toString()
  if (typeof value === "boolean") return value.toString()
  if (Array.isArray(value)) return value.join(", ")
  if (typeof value === "object") {
    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
  return String(value)
}

/**
 * Gets localized text with fallback to English, ensuring null safety
 */
export function getLocalizedText(
  englishText: string | null | undefined,
  germanText?: string | null | undefined,
  language = "en",
): string {
  const safeEnglishText = safeString(englishText)
  const safeGermanText = safeString(germanText)

  if (language === "de" && safeGermanText && safeGermanText.trim() !== "") {
    return safeGermanText
  }
  return safeEnglishText
}

/**
 * Safely formats ingredients array to string
 */
export function formatIngredients(ingredients?: string[] | string | null): string {
  if (!ingredients) return ""
  if (typeof ingredients === "string") return ingredients
  if (Array.isArray(ingredients)) {
    return ingredients
      .filter((ingredient) => ingredient && typeof ingredient === "string")
      .slice(0, 5)
      .join(" • ")
  }
  return ""
}

/**
 * Safely processes allergens array
 */
export function processAllergens(allergens?: string[] | string | null): string[] {
  if (!allergens) return []
  if (Array.isArray(allergens)) {
    return allergens.filter((allergen) => allergen && typeof allergen === "string")
  }
  if (typeof allergens === "string") {
    try {
      const parsed = JSON.parse(allergens)
      if (Array.isArray(parsed)) {
        return parsed.filter((allergen) => allergen && typeof allergen === "string")
      }
    } catch {
      // If JSON parse fails, try comma-separated
      return allergens
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item)
    }
  }
  return []
}

/**
 * Safely highlights search terms in text
 */
export function highlightSearchTerm(text: string | null | undefined, searchTerm: string): string | React.ReactNode[] {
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

/**
 * Safely formats price with currency
 */
export function formatPrice(price: number | string | null | undefined, currency = "€"): string {
  if (price === null || price === undefined) return `${currency}0.00`

  const numericPrice = typeof price === "string" ? Number.parseFloat(price) : price
  if (isNaN(numericPrice)) return `${currency}0.00`

  return `${currency}${numericPrice.toFixed(2)}`
}

/**
 * Safely truncates text to specified length
 */
export function truncateText(text: string | null | undefined, maxLength = 100): string {
  const safeText = safeString(text)
  if (safeText.length <= maxLength) return safeText
  return safeText.substring(0, maxLength).trim() + "..."
}

/**
 * Get current day of week safely
 */
export function getCurrentDayOfWeek(): string {
  try {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
    const today = new Date()
    return days[today.getDay()] || "monday"
  } catch {
    return "monday"
  }
}

/**
 * Get business hours for current day
 */
export function getBusinessHoursForDay(businessHours: any): string {
  try {
    if (!businessHours || typeof businessHours !== "object") {
      return "Closed"
    }

    const currentDay = getCurrentDayOfWeek()

    // Try different key formats
    const possibleKeys = [
      currentDay,
      currentDay.toLowerCase(),
      currentDay.toUpperCase(),
      currentDay.substring(0, 3),
      currentDay.substring(0, 3).toLowerCase(),
      currentDay.substring(0, 3).toUpperCase(),
      currentDay.charAt(0).toUpperCase() + currentDay.slice(1),
    ]

    for (const key of possibleKeys) {
      if (businessHours[key]) {
        return safeString(businessHours[key])
      }
    }

    return "Closed"
  } catch {
    return "Closed"
  }
}

/**
 * Process image URL safely
 */
export function processImageUrl(
  url: string | null | undefined,
  fallback = "/placeholder.svg?height=400&width=600",
): string {
  if (!url) {
    return fallback
  }

  try {
    // Handle Supabase storage URLs
    if (url.includes("supabase")) {
      return url
    }

    // Handle relative URLs
    if (url.startsWith("/")) {
      return url
    }

    // Handle full URLs
    if (url.startsWith("http")) {
      return url
    }

    // Default fallback
    return fallback
  } catch {
    return fallback
  }
}

/**
 * Safe currency formatting
 */
export function formatCurrency(amount: number, currency = "EUR"): string {
  try {
    if (typeof Intl !== "undefined" && Intl.NumberFormat) {
      return new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: currency,
      }).format(amount)
    }
    // Fallback
    return `${amount.toFixed(2)} ${currency}`
  } catch {
    return `${amount} ${currency}`
  }
}
