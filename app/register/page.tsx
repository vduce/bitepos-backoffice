"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Loader2,
  Eye,
  EyeOff,
  Globe,
  Utensils,
  CheckCircle,
  Mail,
  ArrowRight,
  ArrowLeft,
  CreditCard,
} from "lucide-react"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"

export default function RegisterPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    first_name: "",
    last_name: "",
    phone: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const [registrationComplete, setRegistrationComplete] = useState(false)
  const [registeredUserId, setRegisteredUserId] = useState<string | null>(null)
  const { signUp } = useAuth()
  const { language, setLanguage } = useLanguage()
  const router = useRouter()

  const searchParams = useSearchParams()
  const selectedPlan = searchParams.get("plan")
  const selectedBilling = searchParams.get("billing") as "monthly" | "yearly" | null

  // Plan details for display
  const planDetails = {
    free: { name: "Free", price: 0 },
    standard: { name: "Standard", price: selectedBilling === "yearly" ? 552 : 69 },
    premium: { name: "Premium", price: selectedBilling === "yearly" ? 792 : 99 },
  }

  const currentPlan = selectedPlan ? planDetails[selectedPlan as keyof typeof planDetails] : null

  useEffect(() => {
    // If no plan selected, redirect to pricing
    if (!selectedPlan || !selectedBilling) {
      router.push("/platform/pricing")
    }
  }, [selectedPlan, selectedBilling, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long")
      setLoading(false)
      return
    }

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      setError("First name and last name are required")
      setLoading(false)
      return
    }

    const userData = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      phone: formData.phone,
    }

    console.log("=== Registration form submitted ===")
    console.log("Email:", formData.email)

    const result = await signUp(formData.email, formData.password, userData)

    console.log("SignUp result:", result)

    if (result.error) {
      console.error("Registration failed:", result.error)
      setError(result.error)
      setLoading(false)
    } else {
      console.log("Registration successful")
      console.log("User from result:", result.user)
      console.log("User ID:", result.user?.id)

      setRegistrationComplete(true)

      // Get user ID directly from the result.user
      const userId = result.user?.id
      console.log("Extracted user ID:", userId)

      if (userId) {
        setRegisteredUserId(userId)
        setLoading(false)

        // Move to step 2 (subscription) if paid plan selected
        if (selectedPlan && selectedPlan !== "free") {
          setCurrentStep(2)
        } else {
          // For free plan, show success message
          setSuccess(
            "Account created successfully! Please check your email and verify your account, then you can login.",
          )
        }
      } else {
        console.error("No user ID found in result")
        setError("Registration completed but user ID not found. Please try logging in.")
        setLoading(false)
      }
    }
  }

  const handleSubscription = async () => {
    console.log("=== Starting subscription process ===")
    console.log("selectedPlan:", selectedPlan)
    console.log("selectedBilling:", selectedBilling)
    console.log("registeredUserId:", registeredUserId)
    console.log("formData.email:", formData.email)

    if (!selectedPlan || !selectedBilling || selectedPlan === "free" || !registeredUserId) {
      console.error("Missing required data for subscription:", {
        selectedPlan,
        selectedBilling,
        registeredUserId,
        email: formData.email,
      })
      setError("Missing subscription data. Please try again.")
      return
    }

    setLoading(true)
    setError("")

    try {
      console.log("Creating Stripe checkout session...")
      console.log("Sending data:", {
        planName: selectedPlan,
        billingCycle: selectedBilling,
        userEmail: formData.email,
        userId: registeredUserId,
      })

      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planName: selectedPlan,
          billingCycle: selectedBilling,
          userEmail: formData.email,
          userId: registeredUserId,
        }),
      })

      console.log("Response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error("Checkout session error:", errorData)
        setError(errorData.error || "Failed to create checkout session. Please try again.")
        setLoading(false)
        return
      }

      const data = await response.json()
      console.log("Checkout session response:", data)

      if (data.success && data.url) {
        console.log("Redirecting to Stripe checkout:", data.url)
        // Redirect to Stripe checkout
        window.location.href = data.url
      } else {
        console.error("Invalid response data:", data)
        setError(data.error || "Failed to create checkout session")
        setLoading(false)
      }
    } catch (error) {
      console.error("Error creating checkout session:", error)
      setError("Failed to process subscription. Please try again.")
      setLoading(false)
    }
  }

  const handleSkipSubscription = () => {
    // Redirect to login page with success message
    router.push("/login?message=registration-complete")
  }

  // Show success message for free plan
  if (success && selectedPlan === "free") {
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
                <CheckCircle className="w-16 h-16 text-green-500" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Registration Successful!</CardTitle>
              <CardDescription className="text-gray-600">Your account has been created successfully</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription className="text-sm">{success}</AlertDescription>
              </Alert>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Next Steps:</h3>
                <ol className="text-sm text-blue-800 space-y-1">
                  <li>1. Check your email inbox for a verification link</li>
                  <li>2. Click the verification link to confirm your email</li>
                  <li>3. Return here and log in</li>
                  <li>4. Complete your restaurant setup</li>
                </ol>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Link href="/login" className="w-full">
                <Button className="w-full h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-md">
                  Go to Login
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl space-y-6">
        {/* Logo and Language Selector */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-800 rounded-lg flex items-center justify-center">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">BitePOS</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Globe className="w-4 h-4 mr-2" />
                {language.toUpperCase()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLanguage("en")}>🇺🇸 English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage("de")}>🇩🇪 Deutsch</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center space-x-2 ${currentStep >= 1 ? "text-primary-600" : "text-gray-400"}`}>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep >= 1 ? "bg-primary-600 text-white" : "bg-gray-200"
              }`}
            >
              {registrationComplete ? <CheckCircle className="w-4 h-4" /> : "1"}
            </div>
            <span className="text-sm font-medium">Create Account</span>
          </div>
          {selectedPlan && selectedPlan !== "free" && (
            <>
              <div className="w-8 h-0.5 bg-gray-300"></div>
              <div className={`flex items-center space-x-2 ${currentStep >= 2 ? "text-primary-600" : "text-gray-400"}`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= 2 ? "bg-primary-600 text-white" : "bg-gray-200"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Subscription</span>
              </div>
            </>
          )}
        </div>

        <Card className="shadow-xl border-0">
          {currentStep === 1 ? (
            <>
              <CardHeader className="space-y-1 text-center">
                <CardTitle className="text-2xl font-bold text-gray-900">Create Your Account</CardTitle>
                <CardDescription className="text-gray-600">
                  Sign up to get started. You'll verify your email and then set up your restaurant.
                </CardDescription>
                {currentPlan && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                    <p className="text-sm text-blue-800 font-medium">
                      Selected Plan: {currentPlan.name} ({selectedBilling === "yearly" ? "Yearly" : "Monthly"})
                    </p>
                    <p className="text-lg font-bold text-blue-900">
                      €{currentPlan.price.toFixed(2)}/{selectedBilling === "yearly" ? "year" : "month"}
                    </p>
                  </div>
                )}
              </CardHeader>
              <form onSubmit={handleRegistration}>
                <CardContent className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name">First Name *</Label>
                      <Input
                        id="first_name"
                        name="first_name"
                        type="text"
                        placeholder="John"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="last_name">Last Name *</Label>
                      <Input
                        id="last_name"
                        name="last_name"
                        type="text"
                        placeholder="Doe"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={loading}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 6 characters"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        className="h-11 pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Repeat your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="h-11"
                    />
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-4">
                  <Button
                    type="submit"
                    className="w-full h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-md"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>

                  <div className="text-sm text-center">
                    Already have an account?{" "}
                    <Link href="/login" className="text-primary-600 hover:text-primary-700 hover:underline font-medium">
                      Sign in here
                    </Link>
                  </div>
                </CardFooter>
              </form>
            </>
          ) : (
            <>
              <CardHeader className="space-y-1 text-center">
                <CardTitle className="text-2xl font-bold text-gray-900">Complete Your Subscription</CardTitle>
                <CardDescription className="text-gray-600">
                  Your account has been created! Now complete your {currentPlan?.name} plan subscription.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="text-center space-y-4">
                  <div className="p-6 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-green-800">Account Created Successfully!</h3>
                    <p className="text-sm text-green-600">A verification email has been sent to {formData.email}</p>
                    {/* Debug info - remove in production */}
                    <p className="text-xs text-gray-500 mt-2">User ID: {registeredUserId}</p>
                  </div>

                  {currentPlan && (
                    <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-800 text-lg mb-2">{currentPlan.name} Plan</h4>
                      <p className="text-2xl font-bold text-blue-900 mb-2">
                        €{currentPlan.price.toFixed(2)}/{selectedBilling === "yearly" ? "year" : "month"}
                      </p>
                      <p className="text-sm text-blue-600">
                        {selectedBilling === "yearly" && currentPlan.price > 0 && <>Save 20% with yearly billing!</>}
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    <p className="text-gray-600">
                      Click below to proceed with your subscription payment. You can verify your email after completing
                      the payment.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={handleSubscription}
                        disabled={loading}
                        className="flex-1 h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-md"
                      >
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <CreditCard className="mr-2 h-4 w-4" />
                        Complete Payment
                      </Button>

                      <Button onClick={handleSkipSubscription} variant="outline" className="flex-1 h-11 bg-transparent">
                        Skip for Now
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button onClick={() => setCurrentStep(1)} variant="ghost" className="w-full">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Registration
                  </Button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
