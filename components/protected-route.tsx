"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
  requireSetup?: boolean
}

export function ProtectedRoute({ children, allowedRoles = [], requireSetup = true }: ProtectedRouteProps) {
  const { user, userData, loading } = useAuth()
  const router = useRouter()
  const hasValidatedRef = useRef(false)

  useEffect(() => {
    // Prevent back navigation if user is not authenticated
    const handlePopState = (event: PopStateEvent) => {
      if (!user || !userData) {
        event.preventDefault()
        router.replace("/login")
        return false
      }
    }

    if (typeof window !== "undefined") {
      window.addEventListener("popstate", handlePopState)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("popstate", handlePopState)
      }
    }
  }, [user, userData, router])

  useEffect(() => {
    // Add a small delay to prevent race conditions during window focus changes
    const timeoutId = setTimeout(() => {
      if (!loading) {
        // Not authenticated
        if (!user) {
          console.log("ProtectedRoute: No user, redirecting to login")
          router.replace("/login")
          return
        }

        // No user data
        if (!userData) {
          console.log("ProtectedRoute: No userData, redirecting to login")
          router.replace("/login")
          return
        }

        // Setup required but not completed
        if (requireSetup && !userData.setup_completed) {
          console.log("ProtectedRoute: Setup not completed, redirecting to setup")
          router.replace("/setup")
          return
        }

        // Role check
        if (allowedRoles.length > 0 && !allowedRoles.includes(userData.role)) {
          console.log("ProtectedRoute: Role not allowed, redirecting to unauthorized")
          router.replace("/unauthorized")
          return
        }

        // Mark as validated
        hasValidatedRef.current = true
        console.log("ProtectedRoute: User validated successfully")
      }
    }, 100) // Small delay to prevent race conditions

    return () => clearTimeout(timeoutId)
  }, [user, userData, loading, router, allowedRoles, requireSetup])

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Show loading while redirecting
  if (!user || !userData || (requireSetup && !userData.setup_completed)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    )
  }

  // Role check failed
  if (allowedRoles.length > 0 && !allowedRoles.includes(userData.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Checking permissions...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
