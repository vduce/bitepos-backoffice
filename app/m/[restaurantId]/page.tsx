"use client"

import { useEffect } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function ShortMenuRedirect() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const restaurantId = params.restaurantId as string
  const tableId = searchParams.get("table")

  useEffect(() => {
    if (restaurantId) {
      // Construct the full menu URL
      const menuUrl = `/menu/${restaurantId}${tableId ? `?table=${tableId}` : ""}`
      console.log("Redirecting to:", menuUrl)

      // Redirect to the full menu page
      router.replace(menuUrl)
    }
  }, [restaurantId, tableId, router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-gray-600">Redirecting to menu...</p>
      </div>
    </div>
  )
}
