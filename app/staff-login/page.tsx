"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Eye, EyeOff, Utensils, ArrowLeft } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export default function StaffLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      console.log("Attempting staff login for:", email)

      // Use the authenticate_staff function
      const { data, error } = await supabase.rpc("authenticate_staff", {
        email_input: email.trim(),
        password_input: password,
      })

      console.log("Authentication response:", { data, error })

      if (error) {
        console.error("Authentication error:", error)
        throw error
      }

      if (!data || data.length === 0) {
        setError("Invalid email or password")
        return
      }

      const staffData = data[0]
      console.log("Staff authenticated:", staffData)

      // Store staff session in localStorage
      localStorage.setItem(
        "staff_session",
        JSON.stringify({
          id: staffData.user_id,
          email: staffData.email,
          first_name: staffData.first_name,
          last_name: staffData.last_name,
          role: staffData.role,
          restaurant_id: staffData.restaurant_id,
          restaurant_name: staffData.restaurant_name,
          loginTime: new Date().toISOString(),
        }),
      )

      console.log("Redirecting based on role:", staffData.role)

      // Redirect based on role - FIXED: Chef goes to chef-dashboard, waiter to staff-dashboard
      if (staffData.role === "chef") {
        console.log("Chef login - redirecting to chef-dashboard")
        router.push("/chef-dashboard")
      } else if (staffData.role === "waiter") {
        console.log("Waiter login - redirecting to staff-dashboard")
        router.push("/staff-dashboard")
      } else {
        console.log("Unknown role, redirecting to staff-dashboard")
        router.push("/staff-dashboard")
      }
    } catch (err: any) {
      console.error("Staff login error:", err)
      setError(err.message || "Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Utensils className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Staff Login</CardTitle>
            <CardDescription className="text-gray-600">Sign in to access your restaurant dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="h-11 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-11 px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
                disabled={loading}
              >
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Sign In
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back to Restaurant Owner Login
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
