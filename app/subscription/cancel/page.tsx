"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { XCircle, ArrowLeft, ArrowRight } from "lucide-react"

export default function SubscriptionCancelPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <XCircle className="h-16 w-16 text-orange-500 mx-auto mb-4" />
          <CardTitle className="text-2xl text-orange-600">Subscription Cancelled</CardTitle>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          <div className="text-center space-y-4">
            <p className="text-gray-600">Your subscription process was cancelled. No payment has been charged.</p>

            <p className="text-sm text-gray-500">
              You can still use our free plan with basic features, or try subscribing again anytime.
            </p>

            <div className="space-y-3 pt-4">
              <Button onClick={() => router.push("/platform/pricing")} className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Pricing
              </Button>
              <Button variant="outline" onClick={() => router.push("/dashboard")} className="w-full">
                Go to Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
