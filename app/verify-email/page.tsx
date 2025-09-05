"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, XCircle, Loader2, Mail, AlertCircle, Utensils } from "lucide-react"
import Link from "next/link"

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error" | "expired">("loading")
  const [message, setMessage] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [resendMessage, setResendMessage] = useState("")
  const [resendError, setResendError] = useState("")

  const { user, resendVerificationEmail } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get("token")

  useEffect(() => {
    if (token) {
      verifyEmail(token)
    } else {
      // If no token, show resend interface
      setStatus("error")
      setMessage("Invalid verification link. Please check your email and try again.")
    }
  }, [token])

  const verifyEmail = async (verificationToken: string) => {
    try {
      console.log("Verifying email with token:", verificationToken)

      const response = await fetch("/api/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: verificationToken }),
      })

      console.log("Verify email response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Verify email error response:", errorText)
        setStatus("error")
        setMessage(`Verification failed: ${response.status} ${response.statusText}`)
        return
      }

      const result = await response.json()
      console.log("Verify email result:", result)

      if (result.success) {
        setStatus("success")
        setMessage("Your email has been verified successfully!")
        setEmail(result.email)

        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/login?verified=true")
        }, 3000)
      } else {
        if (result.error && result.error.includes("expired")) {
          setStatus("expired")
          setMessage("Your verification link has expired. Please request a new one.")
        } else {
          setStatus("error")
          setMessage(result.error || "Failed to verify email. Please try again.")
        }
      }
    } catch (error) {
      console.error("Verification error:", error)
      setStatus("error")
      setMessage("An unexpected error occurred. Please try again.")
    }
  }

  const handleResendEmail = async () => {
    if (!user?.email) return

    setLoading(true)
    setResendError("")
    setResendMessage("")

    const result = await resendVerificationEmail(user.email)

    if (result.success) {
      setResendMessage("Verification email sent successfully! Please check your inbox.")
    } else {
      setResendError(result.error || "Failed to send verification email")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-center">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-800 rounded-lg flex items-center justify-center">
            <Utensils className="w-6 h-6 text-white" />
          </div>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              {status === "loading" && (
                <div className="bg-blue-100 h-16 w-16 rounded-full flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                </div>
              )}
              {status === "success" && (
                <div className="bg-green-100 h-16 w-16 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              )}
              {(status === "error" || status === "expired") && (
                <div className="bg-red-100 h-16 w-16 rounded-full flex items-center justify-center">
                  <XCircle className="h-8 w-8 text-red-600" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              {status === "loading" && "Verifying Email..."}
              {status === "success" && "Email Verified!"}
              {status === "error" && "Verification Failed"}
              {status === "expired" && "Link Expired"}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {token ? message : "We've sent a verification link to your email address"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {email && status === "success" && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  Email verified: <strong>{email}</strong>
                </p>
              </div>
            )}

            {status === "success" && (
              <>
                <p className="text-sm text-gray-500 text-center">Redirecting to login page in 3 seconds...</p>
                <Link href="/login?verified=true">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    Continue to Login
                  </Button>
                </Link>
              </>
            )}

            {(status === "expired" || status === "error") && user?.email && (
              <div className="space-y-4">
                {resendMessage && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription className="text-green-700">{resendMessage}</AlertDescription>
                  </Alert>
                )}

                {resendError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{resendError}</AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleResendEmail}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Mail className="h-4 w-4 mr-2" />
                  Resend Verification Email
                </Button>
              </div>
            )}

            {status === "error" && !user?.email && (
              <div className="space-y-2">
                <Link href="/register">
                  <Button variant="outline" className="w-full bg-transparent">
                    Back to Registration
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="ghost" className="w-full">
                    Try Login Instead
                  </Button>
                </Link>
              </div>
            )}

            {status === "loading" && (
              <p className="text-sm text-gray-500 text-center">Please wait while we verify your email address...</p>
            )}

            {!token && user?.email && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  Please check your email inbox at <strong>{user.email}</strong> and click the verification link to
                  activate your account.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
