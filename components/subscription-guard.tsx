"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Crown, Star, Zap, ArrowRight } from "lucide-react"
import Link from "next/link"

interface SubscriptionGuardProps {
  children: React.ReactNode
  requiredPlan?: "free" | "starter" | "enterprise"
  requiredFeature?: string
  fallback?: React.ReactNode
  showUpgrade?: boolean
}

interface SubscriptionStatus {
  plan: string
  status: string
  features: Record<string, boolean>
}

export function SubscriptionGuard({
  children,
  requiredPlan,
  requiredFeature,
  fallback,
  showUpgrade = true,
}: SubscriptionGuardProps) {
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    checkAccess()
  }, [requiredPlan, requiredFeature])

  const checkAccess = async () => {
    try {
      const response = await fetch("/api/subscription")
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.currentSubscription) {
          setSubscription(data.currentSubscription)

          // Check plan access
          if (requiredPlan) {
            const planHierarchy = { free: 0, starter: 1, enterprise: 2 }
            const currentPlanLevel = planHierarchy[data.currentSubscription.plan as keyof typeof planHierarchy] || 0
            const requiredPlanLevel = planHierarchy[requiredPlan]
            setHasAccess(currentPlanLevel >= requiredPlanLevel)
          }

          // Check feature access
          else if (requiredFeature) {
            setHasAccess(data.currentSubscription.planDetails.features[requiredFeature] === true)
          }

          // Default to allow access if no specific requirements
          else {
            setHasAccess(true)
          }
        }
      }
    } catch (error) {
      console.error("Error checking subscription access:", error)
      setHasAccess(false)
    } finally {
      setLoading(false)
    }
  }

  const getPlanIcon = (planName: string) => {
    switch (planName) {
      case "free":
        return <Zap className="w-5 h-5 text-blue-500" />
      case "starter":
        return <Star className="w-5 h-5 text-orange-500" />
      case "enterprise":
        return <Crown className="w-5 h-5 text-purple-500" />
      default:
        return <Zap className="w-5 h-5" />
    }
  }

  const getPlanName = (planName: string) => {
    switch (planName) {
      case "free":
        return "Free Plan"
      case "starter":
        return "Starter Plan"
      case "enterprise":
        return "Enterprise Plan"
      default:
        return "Unknown Plan"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (hasAccess) {
    return <>{children}</>
  }

  if (fallback) {
    return <>{fallback}</>
  }

  if (!showUpgrade) {
    return null
  }

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <CardTitle className="text-lg">Upgrade Required</CardTitle>
        </div>
        <CardDescription>
          {requiredPlan && (
            <>
              This feature requires the {getPlanName(requiredPlan)} or higher.
              {subscription && (
                <span className="block mt-1">You're currently on the {getPlanName(subscription.plan)}.</span>
              )}
            </>
          )}
          {requiredFeature && (
            <>
              This feature is not included in your current plan.
              {subscription && (
                <span className="block mt-1">You're currently on the {getPlanName(subscription.plan)}.</span>
              )}
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {subscription && getPlanIcon(subscription.plan)}
            <Badge variant="outline">{subscription ? getPlanName(subscription.plan) : "No Plan"}</Badge>
          </div>
          <Link href="/subscription">
            <Button size="sm">
              Upgrade Now
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
