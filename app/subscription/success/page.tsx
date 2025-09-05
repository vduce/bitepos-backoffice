"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Loader2, XCircle } from "lucide-react"

export default function SubscriptionSuccessPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const sessionId = searchParams.get("session_id")

    if (!sessionId) {
      setStatus("error")
      setMessage("No session ID provided")
      return
    }

    const verifyPayment = async () => {
      try {
        const response = await fetch("/api/verify-checkout-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        })

        const data = await response.json()

        if (response.ok && data.success) {
          setStatus("success")
          setMessage("Your subscription has been activated successfully!")

          // Redirect to login after 3 seconds
          setTimeout(() => {
            router.push("/login?payment=success")
          }, 3000)
        } else {
          setStatus("error")
          setMessage(data.error || "Payment verification failed")
        }
      } catch (error) {
        console.error("Error verifying payment:", error)
        setStatus("error")
        setMessage("An error occurred while verifying your payment")
      }
    }

    verifyPayment()
  }, [searchParams, router])

  const handleContinue = () => {
    router.push("/login?payment=success")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              {status === "loading" && <Loader2 className="w-16 h-16 animate-spin text-primary-600" />}
              {status === "success" && <CheckCircle className="w-16 h-16 text-green-600" />}
              {status === "error" && <XCircle className="w-16 h-16 text-red-600" />}
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              {status === "loading" && "Processing Payment..."}
              {status === "success" && "Payment Successful!"}
              {status === "error" && "Payment Error"}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {status === "loading" && "Please wait while we verify your payment"}
              {status === "success" && "Thank you for your subscription"}
              {status === "error" && "There was an issue with your payment"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {message && (
              <Alert className={status === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                <AlertDescription className={status === "success" ? "text-green-800" : "text-red-800"}>
                  {message}
                </AlertDescription>
              </Alert>
            )}

            {status === "success" && (
              <div className="text-center space-y-4">
                <p className="text-sm text-gray-600">You will be redirected to the login page in a few seconds...</p>
                <Button onClick={handleContinue} className="w-full">
                  Continue to Login
                </Button>
              </div>
            )}

            {status === "error" && (
              <div className="text-center">
                <Button onClick={() => router.push("/subscription")} className="w-full">
                  Back to Subscription
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
