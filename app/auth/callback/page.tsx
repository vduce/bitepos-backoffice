"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function CallbackPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [processing, setProcessing] = useState(true)

  useEffect(() => {
    if (!loading && user) {
      // Check for pending subscription after email verification
      const pendingSubscription = sessionStorage.getItem("pendingSubscription")

      if (pendingSubscription && user.email_confirmed_at) {
        try {
          const { plan, billing } = JSON.parse(pendingSubscription)
          sessionStorage.removeItem("pendingSubscription")

          // Redirect to checkout
          setTimeout(() => {
            fetch("/api/create-checkout-session", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                planName: plan,
                billingCycle: billing,
              }),
            })
              .then((response) => response.json())
              .then((data) => {
                if (data.url) {
                  window.location.href = data.url
                } else {
                  router.push("/setup")
                }
              })
              .catch((error) => {
                console.error("Checkout redirect error:", error)
                router.push("/setup")
              })
          }, 2000)
        } catch (error) {
          console.error("Error processing pending subscription:", error)
          router.push("/setup")
        }
      } else {
        // No pending subscription, redirect to setup or dashboard
        setTimeout(() => {
          router.push("/setup")
        }, 1000)
      }
    } else if (!loading && !user) {
      // Not authenticated, redirect to login
      router.push("/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    // Set processing to false after a short delay
    const timer = setTimeout(() => {
      setProcessing(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  if (loading || processing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Processing your authentication...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  )
}
