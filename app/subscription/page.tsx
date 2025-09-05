"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DashboardLayout } from "@/components/dashboard-layout"
import {
  Check,
  X,
  Crown,
  Zap,
  Star,
  Calendar,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Globe,
  Menu,
  QrCode,
  ShoppingCart,
  Mail,
  Settings,
  Code,
  AlertTriangle,
  Users,
  ChefHat,
  Clock,
  MessageCircle,
  Headphones,
  CalendarCheck,
  Infinity,
  Building2,
  Sparkles,
  CreditCard,
} from "lucide-react"
import SubscriptionCheckoutButton from "@/components/subscription-checkout-button"

interface SubscriptionPlan {
  id: string
  name: string
  display_name: string
  description: string
  price_monthly: number
  price_yearly: number
  features: Record<string, boolean>
  limits: Record<string, number | string>
  is_popular: boolean
  display_order: number
}

interface CurrentSubscription {
  plan: string
  status: string
  expiresAt: string
  billingCycle: string
  planDetails: SubscriptionPlan
}

interface SubscriptionHistory {
  id: string
  from_plan: string
  to_plan: string
  action: string
  amount: number
  billing_cycle: string
  created_at: string
}

export default function SubscriptionPage() {
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription | null>(null)
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([])
  const [subscriptionHistory, setSubscriptionHistory] = useState<SubscriptionHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [warning, setWarning] = useState("")
  const [upgrading, setUpgrading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [dialogOpen, setDialogOpen] = useState(false)

  // Fallback plans with updated names and pricing
  const fallbackPlans: SubscriptionPlan[] = [
    {
      id: "1",
      name: "free",
      display_name: "Free",
      description: "Perfect for small restaurants getting started",
      price_monthly: 0,
      price_yearly: 0,
      features: {
        menu_management: true,
        unlimited_menu_items: true,
        unlimited_tables: true,
        unlimited_qr_codes: true,
        unlimited_orders: true,
        staff_accounts: true,
        chef_accounts: false,
        email_support: true,
        chat_support: false,
        priority_support: false,
        dedicated_support: false,
        table_reservations: false,
        custom_domain: false,
        api_access: false,
        multi_location: false,
      },
      limits: {
        max_menu_items: -1,
        max_tables: -1,
        max_qr_codes: -1,
        max_orders_per_month: -1,
        max_staff_accounts: 10,
        max_chef_accounts: 0,
        support_response_time: "24-48 hours",
        support_type: "Email only",
      },
      is_popular: false,
      display_order: 1,
    },
    {
      id: "2",
      name: "standard",
      display_name: "Standard",
      description: "Great for growing restaurants with more features",
      price_monthly: 69.0,
      price_yearly: 552.0, // 20% discount
      features: {
        menu_management: true,
        unlimited_menu_items: true,
        unlimited_tables: true,
        unlimited_qr_codes: true,
        unlimited_orders: true,
        staff_accounts: true,
        chef_accounts: true,
        email_support: true,
        chat_support: true,
        priority_support: false,
        dedicated_support: false,
        table_reservations: true,
        custom_domain: true,
        api_access: false,
        multi_location: false,
      },
      limits: {
        max_menu_items: -1,
        max_tables: -1,
        max_qr_codes: -1,
        max_orders_per_month: -1,
        max_staff_accounts: 25,
        max_chef_accounts: 2,
        support_response_time: "12 hours",
        support_type: "Email + Chat",
      },
      is_popular: true,
      display_order: 2,
    },
    {
      id: "3",
      name: "premium",
      display_name: "Premium",
      description: "Complete solution for large restaurants and chains",
      price_monthly: 99.0,
      price_yearly: 792.0, // 20% discount
      features: {
        menu_management: true,
        unlimited_menu_items: true,
        unlimited_tables: true,
        unlimited_qr_codes: true,
        unlimited_orders: true,
        staff_accounts: true,
        chef_accounts: true,
        email_support: true,
        chat_support: true,
        priority_support: true,
        dedicated_support: true,
        table_reservations: true,
        custom_domain: true,
        api_access: true,
        multi_location: true,
      },
      limits: {
        max_menu_items: -1,
        max_tables: -1,
        max_qr_codes: -1,
        max_orders_per_month: -1,
        max_staff_accounts: -1,
        max_chef_accounts: -1,
        support_response_time: "Priority",
        support_type: "Dedicated Support",
      },
      is_popular: false,
      display_order: 3,
    },
  ]

  useEffect(() => {
    fetchSubscriptionData()
  }, [])

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true)
      setError("")
      setWarning("")

      const response = await fetch("/api/subscription", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Failed to load subscription data")
      }

      if (data.warning) {
        setWarning(data.warning)
      }

      setCurrentSubscription(data.currentSubscription)
      setAvailablePlans(data.availablePlans || fallbackPlans)
      setSubscriptionHistory(data.subscriptionHistory || [])
    } catch (error: any) {
      console.error("Error fetching subscription data:", error)
      setError(error.message || "Failed to load subscription data")
      // Use fallback data on error
      setAvailablePlans(fallbackPlans)
      setCurrentSubscription({
        plan: "free",
        status: "active",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        billingCycle: "monthly",
        planDetails: fallbackPlans[0],
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubscriptionChange = async (planName: string, cycle: string) => {
    try {
      setUpgrading(true)
      setError("")

      const response = await fetch("/api/subscription", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planName, billingCycle: cycle }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to update subscription: ${errorText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Failed to update subscription")
      }

      await fetchSubscriptionData()
      setDialogOpen(false)
      setSelectedPlan(null)
    } catch (error: any) {
      console.error("Error updating subscription:", error)
      setError(error.message || "Failed to update subscription")
    } finally {
      setUpgrading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    } catch {
      return "Invalid date"
    }
  }

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case "free":
        return <Zap className="w-5 h-5 text-blue-500" />
      case "standard":
        return <Star className="w-5 h-5 text-orange-500" />
      case "premium":
        return <Crown className="w-5 h-5 text-purple-500" />
      default:
        return <Zap className="w-5 h-5" />
    }
  }

  const getFeatureIcon = (featureName: string) => {
    const iconMap: Record<string, any> = {
      menu_management: <Menu className="w-4 h-4" />,
      unlimited_menu_items: <Infinity className="w-4 h-4" />,
      unlimited_tables: <Settings className="w-4 h-4" />,
      unlimited_qr_codes: <QrCode className="w-4 h-4" />,
      unlimited_orders: <ShoppingCart className="w-4 h-4" />,
      staff_accounts: <Users className="w-4 h-4" />,
      chef_accounts: <ChefHat className="w-4 h-4" />,
      email_support: <Mail className="w-4 h-4" />,
      chat_support: <MessageCircle className="w-4 h-4" />,
      priority_support: <Sparkles className="w-4 h-4" />,
      dedicated_support: <Headphones className="w-4 h-4" />,
      table_reservations: <CalendarCheck className="w-4 h-4" />,
      custom_domain: <Globe className="w-4 h-4" />,
      api_access: <Code className="w-4 h-4" />,
      multi_location: <Building2 className="w-4 h-4" />,
    }
    return iconMap[featureName] || <Settings className="w-4 h-4" />
  }

  const getFeatureLabel = (featureName: string) => {
    const labelMap: Record<string, string> = {
      menu_management: "Menu Management",
      unlimited_menu_items: "Unlimited Menu Items",
      unlimited_tables: "Unlimited Tables",
      unlimited_qr_codes: "Unlimited QR Codes",
      unlimited_orders: "Unlimited Orders",
      staff_accounts: "Staff/Waiter Accounts",
      chef_accounts: "Chef Accounts",
      email_support: "Email Support",
      chat_support: "Chat Support",
      priority_support: "Priority Support",
      dedicated_support: "Dedicated Support",
      table_reservations: "Table Reservations",
      custom_domain: "Custom Domain",
      api_access: "API Access",
      multi_location: "Multi-Location Support",
    }
    return labelMap[featureName] || featureName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getLimitLabel = (limitName: string) => {
    const labelMap: Record<string, string> = {
      max_menu_items: "Menu Items",
      max_orders_per_month: "Orders per Month",
      max_staff_accounts: "Staff Accounts",
      max_chef_accounts: "Chef Accounts",
      max_tables: "Tables",
      support_response_time: "Support Response",
    }
    return labelMap[limitName] || limitName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getLimitIcon = (limitName: string) => {
    const iconMap: Record<string, any> = {
      max_menu_items: <Menu className="w-4 h-4" />,
      max_orders_per_month: <ShoppingCart className="w-4 h-4" />,
      max_staff_accounts: <Users className="w-4 h-4" />,
      max_chef_accounts: <ChefHat className="w-4 h-4" />,
      max_tables: <Settings className="w-4 h-4" />,
      support_response_time: <Clock className="w-4 h-4" />,
    }
    return iconMap[limitName] || <Settings className="w-4 h-4" />
  }

  const getPrice = (plan: SubscriptionPlan, cycle: "monthly" | "yearly") => {
    return cycle === "yearly" ? plan.price_yearly : plan.price_monthly
  }

  const getSavings = (plan: SubscriptionPlan) => {
    if (plan.price_monthly === 0 || plan.price_yearly === 0) {
      return { amount: 0, percentage: 0 }
    }
    const monthlyTotal = plan.price_monthly * 12
    const yearlySavings = monthlyTotal - plan.price_yearly
    const savingsPercentage = Math.round((yearlySavings / monthlyTotal) * 100)
    return { amount: yearlySavings, percentage: savingsPercentage }
  }

  const formatLimit = (value: number | string) => {
    if (typeof value === "string") return value
    return value === -1 ? "Unlimited" : value.toLocaleString()
  }

  const separateFeatures = (features: Record<string, boolean>) => {
    const available = Object.entries(features).filter(([_, enabled]) => enabled)
    const unavailable = Object.entries(features).filter(([_, enabled]) => !enabled)
    return { available, unavailable }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center space-y-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-gray-600">Loading subscription details...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6 p-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Subscription Management</h1>
            <p className="text-gray-600 mt-1">Manage your restaurant subscription and billing</p>
          </div>
          <Button
            onClick={fetchSubscriptionData}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 bg-transparent"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Alerts */}
        {warning && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2 text-yellow-800">
                <AlertTriangle className="w-4 h-4" />
                <p className="text-sm">{warning}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-red-800">
                  <AlertCircle className="w-4 h-4" />
                  <p className="text-sm">{error}</p>
                </div>
                <Button onClick={fetchSubscriptionData} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="current" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="current">Current Plan</TabsTrigger>
            <TabsTrigger value="plans">Available Plans</TabsTrigger>
            <TabsTrigger value="history">Billing History</TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-6 mt-6">
            {currentSubscription ? (
              <>
                {/* Current Plan Card */}
                <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                          {getPlanIcon(currentSubscription.planDetails.name)}
                        </div>
                        <div>
                          <CardTitle className="text-xl">{currentSubscription.planDetails.display_name}</CardTitle>
                          <CardDescription className="text-sm mt-1">
                            {currentSubscription.planDetails.description}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant={currentSubscription.status === "active" ? "default" : "secondary"}>
                        {currentSubscription.status.charAt(0).toUpperCase() + currentSubscription.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-gray-900">
                          €{currentSubscription.planDetails.price_monthly.toFixed(2)}
                        </div>
                        <p className="text-sm text-gray-600">per month</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                        <div className="text-lg font-semibold text-gray-900">Billing</div>
                        <p className="text-sm text-gray-600 capitalize">{currentSubscription.billingCycle}</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                        <div className="text-lg font-semibold text-gray-900">Next Bill</div>
                        <p className="text-sm text-gray-600">{formatDate(currentSubscription.expiresAt)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Features Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Available Features */}
                  <Card>
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Check className="w-5 h-5 text-green-500" />
                        Available Features
                      </CardTitle>
                      <CardDescription className="text-sm">Features included in your plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {separateFeatures(currentSubscription.planDetails.features).available.map(([feature, _]) => (
                          <div key={feature} className="flex items-center space-x-3 p-2 bg-green-50 rounded-md">
                            <div className="flex items-center space-x-2 text-green-600">
                              {getFeatureIcon(feature)}
                              <Check className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-gray-900">{getFeatureLabel(feature)}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Unavailable Features */}
                  <Card>
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <X className="w-5 h-5 text-gray-400" />
                        Unavailable Features
                      </CardTitle>
                      <CardDescription className="text-sm">Features not included in your plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {separateFeatures(currentSubscription.planDetails.features).unavailable.length > 0 ? (
                          separateFeatures(currentSubscription.planDetails.features).unavailable.map(([feature, _]) => (
                            <div key={feature} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-md">
                              <div className="flex items-center space-x-2 text-gray-400">
                                {getFeatureIcon(feature)}
                                <X className="w-4 h-4" />
                              </div>
                              <span className="text-sm text-gray-500">{getFeatureLabel(feature)}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6">
                            <Sparkles className="w-8 h-8 text-green-500 mx-auto mb-2" />
                            <p className="text-sm font-medium text-green-700">All features included!</p>
                            <p className="text-xs text-gray-600">Your plan has everything we offer.</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Plan Limits */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Plan Limits & Support</CardTitle>
                    <CardDescription className="text-sm">Usage limits and support details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(currentSubscription.planDetails.limits).map(([limit, value]) => (
                        <div key={limit} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {getLimitIcon(limit)}
                              <span className="text-sm text-gray-700">{getLimitLabel(limit)}</span>
                            </div>
                            <span className="font-semibold text-sm text-gray-900">{formatLimit(value)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="border-2 border-dashed border-gray-300">
                <CardContent className="p-8 text-center">
                  <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Subscription</h3>
                  <p className="text-gray-600 mb-6">You don't have an active subscription yet.</p>
                  <Button>
                    Choose a Plan
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="plans" className="space-y-6 mt-6">
            {/* Billing Toggle */}
            <Card className="w-fit mx-auto">
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <span
                    className={`text-sm font-medium ${billingCycle === "monthly" ? "text-gray-900" : "text-gray-500"}`}
                  >
                    Monthly
                  </span>
                  <Switch
                    checked={billingCycle === "yearly"}
                    onCheckedChange={(checked) => setBillingCycle(checked ? "yearly" : "monthly")}
                  />
                  <span
                    className={`text-sm font-medium ${billingCycle === "yearly" ? "text-gray-900" : "text-gray-500"}`}
                  >
                    Yearly
                  </span>
                  {billingCycle === "yearly" && <Badge className="bg-green-100 text-green-800 text-xs">Save 20%</Badge>}
                </div>
              </CardContent>
            </Card>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {availablePlans.map((plan) => {
                const price = getPrice(plan, billingCycle)
                const savings = getSavings(plan)
                const isCurrentPlan = currentSubscription?.planDetails.name === plan.name
                const { available, unavailable } = separateFeatures(plan.features)

                return (
                  <Card
                    key={plan.id}
                    className={`relative transition-all duration-200 hover:shadow-lg ${
                      plan.is_popular
                        ? "border-2 border-orange-400 shadow-md"
                        : isCurrentPlan
                          ? "border-2 border-green-400 shadow-md"
                          : "border hover:border-gray-300"
                    }`}
                  >
                    {plan.is_popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-orange-500 text-white text-xs px-3 py-1">
                          <Star className="w-3 h-3 mr-1" />
                          Popular
                        </Badge>
                      </div>
                    )}
                    {isCurrentPlan && (
                      <div className="absolute -top-3 right-4">
                        <Badge className="bg-green-500 text-white text-xs px-3 py-1">
                          <Check className="w-3 h-3 mr-1" />
                          Current
                        </Badge>
                      </div>
                    )}

                    <CardHeader className="text-center pb-4 pt-6">
                      <div className="flex justify-center mb-3">
                        <div className="p-3 bg-gray-50 rounded-xl">{getPlanIcon(plan.name)}</div>
                      </div>
                      <CardTitle className="text-xl">{plan.display_name}</CardTitle>
                      <CardDescription className="text-sm h-10 flex items-center justify-center">
                        {plan.description}
                      </CardDescription>
                      <div className="mt-4">
                        <span className="text-3xl font-bold text-gray-900">€{price.toFixed(2)}</span>
                        <span className="text-gray-600">/{billingCycle === "yearly" ? "year" : "month"}</span>
                        {billingCycle === "yearly" && plan.price_yearly > 0 && savings.amount > 0 && (
                          <div className="text-xs text-green-600 mt-1">Save €{savings.amount.toFixed(2)} (20% off)</div>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Available Features */}
                      <div>
                        <h4 className="font-medium text-gray-900 text-sm mb-2 flex items-center gap-1">
                          <Check className="w-4 h-4 text-green-500" />
                          Included Features
                        </h4>
                        <div className="space-y-2">
                          {available.slice(0, 5).map(([feature, _]) => (
                            <div key={feature} className="flex items-center space-x-2 text-sm">
                              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                              <span className="text-gray-700">{getFeatureLabel(feature)}</span>
                            </div>
                          ))}
                          {available.length > 5 && (
                            <div className="text-xs text-gray-500">+{available.length - 5} more features</div>
                          )}
                        </div>
                      </div>

                      {/* Key Limits */}
                      <div>
                        <h4 className="font-medium text-gray-900 text-sm mb-2">Key Limits</h4>
                        <div className="space-y-1">
                          {Object.entries(plan.limits)
                            .slice(0, 3)
                            .map(([limit, value]) => (
                              <div key={limit} className="flex justify-between text-xs">
                                <span className="text-gray-600">{getLimitLabel(limit)}</span>
                                <span className="font-medium text-gray-900">{formatLimit(value)}</span>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="pt-4">
                        {isCurrentPlan ? (
                          <Button disabled className="w-full bg-transparent" variant="outline">
                            <Check className="w-4 h-4 mr-2" />
                            Current Plan
                          </Button>
                        ) : plan.name === "free" ? (
                          <Button
                            onClick={() => handleSubscriptionChange(plan.name, billingCycle)}
                            disabled={upgrading}
                            className="w-full"
                            variant="outline"
                          >
                            {upgrading ? (
                              <>
                                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                Switching...
                              </>
                            ) : (
                              <>
                                Switch to Free
                                <ArrowRight className="w-4 h-4 ml-2" />
                              </>
                            )}
                          </Button>
                        ) : (
                          <SubscriptionCheckoutButton
                            planName={plan.name}
                            billingCycle={billingCycle}
                            amount={price}
                            className="w-full"
                          >
                            {currentSubscription?.planDetails.name === "free" ? "Upgrade Now" : "Switch Plan"}
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </SubscriptionCheckoutButton>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Subscription History
                </CardTitle>
                <CardDescription>Your subscription changes and billing history</CardDescription>
              </CardHeader>
              <CardContent>
                {subscriptionHistory.length > 0 ? (
                  <div className="space-y-4">
                    {subscriptionHistory.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <ArrowRight className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {record.action.charAt(0).toUpperCase() + record.action.slice(1)} to{" "}
                              {record.to_plan.charAt(0).toUpperCase() + record.to_plan.slice(1)}
                            </p>
                            <p className="text-sm text-gray-600">
                              From {record.from_plan} • {record.billing_cycle}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">€{record.amount.toFixed(2)}</p>
                          <p className="text-sm text-gray-600">{formatDate(record.created_at)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No History Yet</h3>
                    <p className="text-gray-600">Your subscription changes will appear here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Upgrade Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Plan Change</DialogTitle>
              <DialogDescription>
                {selectedPlan && (
                  <>
                    You're about to switch to the <strong>{selectedPlan.display_name}</strong> plan (
                    {billingCycle === "yearly" ? "yearly" : "monthly"} billing).
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            {selectedPlan && (
              <div className="py-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">New Plan:</span>
                    <span>{selectedPlan.display_name}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-medium">Price:</span>
                    <span>
                      €{getPrice(selectedPlan, billingCycle).toFixed(2)}/{billingCycle.slice(0, -2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-medium">Billing:</span>
                    <span className="capitalize">{billingCycle}</span>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={upgrading}>
                Cancel
              </Button>
              <Button
                onClick={() => selectedPlan && handleSubscriptionChange(selectedPlan.name, billingCycle)}
                disabled={upgrading}
              >
                {upgrading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Confirm Change"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
