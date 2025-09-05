"use client"

import React from "react"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Menu,
  Check,
  X,
  ArrowRight,
  Star,
  Zap,
  Crown,
  Users,
  ChefHat,
  Globe,
  Calendar,
  MenuIcon,
  QrCode,
  ShoppingCart,
  MessageCircle,
  Mail,
  Headphones,
} from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import SubscriptionCheckoutButton from "@/components/subscription-checkout-button"

interface SubscriptionPlan {
  id: string
  name: string
  display_name: string
  description: string
  price_monthly: number
  price_yearly: number
  features: Record<string, boolean>
  limits: Record<string, any>
  is_popular: boolean
  display_order: number
}

export default function PricingPage() {
  const { language, setLanguage } = useLanguage()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [usingDatabase, setUsingDatabase] = useState(false)
  const pathname = usePathname()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0)
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      setLoading(true)
      console.log("🔄 Fetching plans from database API...")

      const response = await fetch("/api/subscription-plans")
      const data = await response.json()

      console.log("📊 API Response:", data)

      if (data.success && data.plans && Array.isArray(data.plans) && data.plans.length > 0) {
        // Use ONLY database plans - no fallback mixing
        console.log("✅ Using DATABASE plans:", data.plans.length, "plans found")

        const dbPlans = data.plans.map((plan: any) => ({
          id: plan.id?.toString() || Math.random().toString(),
          name: plan.name || "unknown",
          display_name: plan.display_name || plan.name || "Unknown Plan",
          description: plan.description || "No description available",
          price_monthly: Number.parseFloat(plan.price_monthly) || 0,
          price_yearly: Number.parseFloat(plan.price_yearly) || 0,
          features: typeof plan.features === "object" ? plan.features : {},
          limits: typeof plan.limits === "object" ? plan.limits : {},
          is_popular: Boolean(plan.is_popular),
          display_order: Number.parseInt(plan.display_order) || 1,
        }))

        // Sort by display_order
        dbPlans.sort((a, b) => a.display_order - b.display_order)

        console.log("🎯 Processed database plans:", dbPlans)
        setPlans(dbPlans)
        setUsingDatabase(true)
      } else {
        console.log("❌ Database API failed or returned no plans")
        console.log("Response data:", data)
        setPlans([])
        setUsingDatabase(false)
      }
    } catch (error) {
      console.error("💥 Error fetching plans from database:", error)
      setPlans([])
      setUsingDatabase(false)
    } finally {
      setLoading(false)
    }
  }

  const handleLanguageChange = (newLanguage: "en" | "de") => {
    setLanguage(newLanguage)
  }

  const navigation = [
    { name: language === "en" ? "Home" : "Startseite", href: "/platform" },
    { name: language === "en" ? "Features" : "Funktionen", href: "/platform/features" },
    { name: language === "en" ? "Pricing" : "Preise", href: "/platform/pricing" },
    { name: language === "en" ? "About" : "Über uns", href: "/platform/about" },
    { name: language === "en" ? "Contact" : "Kontakt", href: "/platform/contact" },
  ]

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case "free":
        return Zap
      case "standard":
        return Star
      case "premium":
        return Crown
      default:
        return Zap
    }
  }

  const getFeatureIcon = (featureName: string) => {
    const iconMap: Record<string, any> = {
      menu_management: MenuIcon,
      unlimited_menu_items: MenuIcon,
      unlimited_tables: QrCode,
      unlimited_qr_codes: QrCode,
      unlimited_orders: ShoppingCart,
      staff_accounts: Users,
      chef_accounts: ChefHat,
      email_support: Mail,
      chat_support: MessageCircle,
      priority_support: Star,
      dedicated_support: Headphones,
      table_reservations: Calendar,
      custom_domain: Globe,
      api_access: Crown,
      multi_location: Crown,
    }
    return iconMap[featureName] || Check
  }

  const getFeatureLabel = (featureName: string) => {
    const labelMap: Record<string, { en: string; de: string }> = {
      menu_management: { en: "Menu Management", de: "Menüverwaltung" },
      unlimited_menu_items: { en: "Unlimited Menu Items", de: "Unbegrenzte Menüpunkte" },
      unlimited_tables: { en: "Unlimited Tables", de: "Unbegrenzte Tische" },
      unlimited_qr_codes: { en: "Unlimited QR Codes", de: "Unbegrenzte QR-Codes" },
      unlimited_orders: { en: "Unlimited Orders", de: "Unbegrenzte Bestellungen" },
      staff_accounts: { en: "Staff/Waiter Accounts", de: "Personal-/Kellner-Konten" },
      chef_accounts: { en: "Chef Accounts", de: "Koch-Konten" },
      email_support: { en: "Email Support", de: "E-Mail-Support" },
      chat_support: { en: "Chat Support", de: "Chat-Support" },
      priority_support: { en: "Priority Support", de: "Priority-Support" },
      dedicated_support: { en: "Dedicated Support", de: "Dedizierter Support" },
      table_reservations: { en: "Table Reservations", de: "Tischreservierungen" },
      custom_domain: { en: "Custom Domain", de: "Custom Domain" },
      api_access: { en: "API Access", de: "API-Zugang" },
      multi_location: { en: "Multi-Location Support", de: "Multi-Standort-Support" },
    }
    return labelMap[featureName]?.[language] || featureName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getLimitLabel = (limitName: string) => {
    const labelMap: Record<string, { en: string; de: string }> = {
      max_menu_items: { en: "Menu Items", de: "Menüpunkte" },
      max_tables: { en: "Tables", de: "Tische" },
      max_qr_codes: { en: "QR Codes", de: "QR-Codes" },
      max_orders_per_month: { en: "Orders per Month", de: "Bestellungen pro Monat" },
      max_staff_accounts: { en: "Staff/Waiter Accounts", de: "Personal-/Kellner-Konten" },
      max_chef_accounts: { en: "Chef Accounts", de: "Koch-Konten" },
      support_response_time: { en: "Support Response Time", de: "Support-Antwortzeit" },
      support_type: { en: "Support Type", de: "Support-Art" },
    }
    return labelMap[limitName]?.[language] || limitName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const formatLimit = (value: any) => {
    if (value === -1) return language === "en" ? "Unlimited" : "Unbegrenzt"
    if (typeof value === "string") return value
    return value?.toLocaleString() || "0"
  }

  const getPrice = (plan: SubscriptionPlan, cycle: "monthly" | "yearly") => {
    return cycle === "yearly" ? plan.price_yearly : plan.price_monthly
  }

  // CORRECTED CALCULATION: Proper 20% discount calculation
  const getSavings = (plan: SubscriptionPlan) => {
    if (plan.price_monthly === 0 || plan.price_yearly === 0) {
      return { amount: 0, percentage: 0 }
    }

    // Calculate what the full year would cost at monthly rate
    const monthlyTotal = plan.price_monthly * 12

    // Calculate how much is saved with yearly pricing
    const yearlySavings = monthlyTotal - plan.price_yearly

    // Calculate the percentage discount
    const savingsPercentage = Math.round((yearlySavings / monthlyTotal) * 100)

    return { amount: yearlySavings, percentage: savingsPercentage }
  }

  // Sort features to show enabled ones first, then disabled ones
  const getSortedFeatures = (features: Record<string, boolean>) => {
    return Object.entries(features).sort(([, aEnabled], [, bEnabled]) => {
      if (aEnabled && !bEnabled) return -1
      if (!aEnabled && bEnabled) return 1
      return 0
    })
  }

  // Get button text based on plan
  const getButtonText = (planName: string) => {
    if (planName.toLowerCase() === "free") {
      return language === "en" ? "Get Started Free" : "Kostenlos starten"
    }
    return language === "en" ? "Start Free Trial" : "Kostenlos testen"
  }

  // Get button styling based on plan
  const getButtonStyle = (plan: SubscriptionPlan) => {
    if (plan.is_popular) {
      return "w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
    }
    return "w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
  }

  // Format plan name for display (capitalize first letter)
  const formatPlanName = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading pricing information...</p>
        </div>
      </div>
    )
  }

  // Show error state if no plans loaded from database
  if (!usingDatabase || plans.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {language === "en" ? "Unable to Load Pricing" : "Preise können nicht geladen werden"}
          </h2>
          <p className="text-gray-600 mb-6">
            {language === "en"
              ? "We're having trouble loading our pricing plans from the database. Please try refreshing the page or contact support."
              : "Wir haben Probleme beim Laden unserer Preispläne aus der Datenbank. Bitte versuchen Sie, die Seite zu aktualisieren oder kontaktieren Sie den Support."}
          </p>
          <div className="space-y-3">
            <Button onClick={() => window.location.reload()} className="w-full">
              {language === "en" ? "Refresh Page" : "Seite aktualisieren"}
            </Button>
            <Link href="/platform/contact">
              <Button variant="outline" className="w-full bg-transparent">
                {language === "en" ? "Contact Support" : "Support kontaktieren"}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/platform" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">B</span>
                </div>
                <span className="text-xl font-bold text-gray-900">BitePOS</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`px-3 py-2 text-sm font-medium transition-colors rounded-md ${
                      isActive
                        ? "bg-blue-100 text-blue-700 font-semibold"
                        : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </div>

            {/* Right side - Language and CTA */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Language Selector */}
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as "en" | "de")}
                  className="appearance-none bg-gray-100 border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="en">🇺🇸 EN</option>
                  <option value="de">🇩🇪 DE</option>
                </select>
              </div>

              <Link href="/login">
                <Button variant="ghost" className="text-gray-700">
                  {language === "en" ? "Sign In" : "Anmelden"}
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
                </Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              <div className="flex flex-col space-y-2">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`px-3 py-2 text-sm font-medium rounded-md ${
                        isActive
                          ? "bg-blue-100 text-blue-700 font-semibold"
                          : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  )
                })}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-sm text-gray-700">{language === "en" ? "Language" : "Sprache"}</span>
                    <select
                      value={language}
                      onChange={(e) => handleLanguageChange(e.target.value as "en" | "de")}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="en">🇺🇸 EN</option>
                      <option value="de">🇩🇪 DE</option>
                    </select>
                  </div>
                  <Link href="/login" className="block px-3 py-2">
                    <Button variant="ghost" className="w-full justify-start">
                      {language === "en" ? "Sign In" : "Anmelden"}
                    </Button>
                  </Link>
                  <Link href="/register" className="block px-3 py-2">
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                      {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
              {language === "en" ? "💰 Save 20% with Annual Billing" : "💰 20% sparen mit jährlicher Abrechnung"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {language === "en" ? (
                <>
                  Simple, Transparent
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Pricing
                  </span>
                </>
              ) : (
                <>
                  Einfache, transparente
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Preise
                  </span>
                </>
              )}
            </h1>
            <p className="text-xl text-gray-600 mb-4 max-w-3xl mx-auto">
              {language === "en"
                ? "Choose the perfect plan for your restaurant. All plans include our core features with no hidden fees or setup costs."
                : "Wählen Sie den perfekten Plan für Ihr Restaurant. Alle Pläne enthalten unsere Kernfunktionen ohne versteckte Gebühren oder Einrichtungskosten."}
            </p>

            {/* No Credit Card Required Text */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className="flex items-center text-green-600 font-medium">
                <Check className="h-5 w-5 mr-2" />
                {language === "en" ? "No credit card required" : "Keine Kreditkarte erforderlich"}
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center text-green-600 font-medium">
                <Check className="h-5 w-5 mr-2" />
                {language === "en" ? "Cancel anytime" : "Jederzeit kündbar"}
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center text-green-600 font-medium">
                <Check className="h-5 w-5 mr-2" />
                {language === "en" ? "Setup in minutes" : "Setup in Minuten"}
              </div>
            </div>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center mb-8">
              <div className="bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingCycle === "monthly"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {language === "en" ? "Monthly" : "Monatlich"}
                </button>
                <button
                  onClick={() => setBillingCycle("yearly")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingCycle === "yearly" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {language === "en" ? "Yearly" : "Jährlich"}
                  <Badge className="ml-2 bg-green-100 text-green-800 text-xs">
                    {language === "en" ? "Save 20%" : "20% sparen"}
                  </Badge>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const IconComponent = getPlanIcon(plan.name)
              const price = getPrice(plan, billingCycle)
              const savings = getSavings(plan)
              const sortedFeatures = getSortedFeatures(plan.features)

              return (
                <Card
                  key={plan.id}
                  className={`relative p-6 ${
                    plan.is_popular ? "border-2 border-blue-500 shadow-lg" : "border border-gray-200"
                  }`}
                >
                  {plan.is_popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white">
                      {language === "en" ? "Most Popular" : "Beliebteste"}
                    </Badge>
                  )}
                  <CardHeader className="text-center pb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold">{formatPlanName(plan.name)}</CardTitle>
                    <p className="text-gray-600">{plan.description}</p>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-gray-900">€{price.toFixed(2)}</span>
                      <span className="text-gray-600">/{language === "en" ? "month" : "Monat"}</span>
                      {billingCycle === "yearly" && savings.amount > 0 && (
                        <div className="text-sm text-green-600 mt-1">
                          {language === "en"
                            ? `Save €${savings.amount.toFixed(2)}/year (${savings.percentage}% off)`
                            : `Sparen Sie €${savings.amount.toFixed(2)}/Jahr (${savings.percentage}% Rabatt)`}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {sortedFeatures.map(([feature, enabled], featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          {enabled ? (
                            <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                          ) : (
                            <X className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                          )}
                          <span className={`text-gray-700 ${!enabled ? "line-through text-gray-400" : ""}`}>
                            {getFeatureLabel(feature)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Limits */}
                    <div className="space-y-2 mb-6 pt-4 border-t">
                      <h4 className="font-semibold text-gray-900 text-sm">
                        {language === "en" ? "Limits & Support" : "Limits & Support"}
                      </h4>
                      {Object.entries(plan.limits).map(([limit, value], limitIndex) => (
                        <div key={limitIndex} className="flex justify-between text-sm">
                          <span className="text-gray-600">{getLimitLabel(limit)}</span>
                          <span className="font-medium text-gray-900">{formatLimit(value)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Button */}
                    <SubscriptionCheckoutButton
                      planName={plan.name.toLowerCase()}
                      billingCycle={billingCycle}
                      className={getButtonStyle(plan)}
                    >
                      {getButtonText(plan.name)}
                    </SubscriptionCheckoutButton>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Compare Plans" : "Pläne vergleichen"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "See exactly what's included in each plan"
                : "Sehen Sie genau, was in jedem Plan enthalten ist"}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">
                    {language === "en" ? "Features" : "Funktionen"}
                  </th>
                  {plans.map((plan) => (
                    <th
                      key={plan.id}
                      className={`text-center py-4 px-6 font-semibold text-gray-900 ${
                        plan.is_popular ? "bg-blue-50" : ""
                      }`}
                    >
                      {formatPlanName(plan.name)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Features Section */}
                <tr className="bg-gray-50">
                  <td colSpan={plans.length + 1} className="py-3 px-6 font-semibold text-gray-900">
                    {language === "en" ? "Core Features" : "Kernfunktionen"}
                  </td>
                </tr>
                {plans.length > 0 &&
                  Object.keys(plans[0].features).map((feature) => (
                    <tr key={feature} className="border-b border-gray-100">
                      <td className="py-3 px-6 text-gray-700 flex items-center gap-2">
                        {React.createElement(getFeatureIcon(feature), { className: "h-4 w-4" })}
                        {getFeatureLabel(feature)}
                      </td>
                      {plans.map((plan) => (
                        <td key={plan.id} className={`py-3 px-6 text-center ${plan.is_popular ? "bg-blue-50" : ""}`}>
                          {plan.features[feature] ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-gray-300 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}

                {/* Limits Section */}
                <tr className="bg-gray-50">
                  <td colSpan={plans.length + 1} className="py-3 px-6 font-semibold text-gray-900">
                    {language === "en" ? "Limits & Support" : "Limits & Support"}
                  </td>
                </tr>
                {plans.length > 0 &&
                  Object.keys(plans[0].limits).map((limit) => (
                    <tr key={limit} className="border-b border-gray-100">
                      <td className="py-3 px-6 text-gray-700">{getLimitLabel(limit)}</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className={`py-3 px-6 text-center ${plan.is_popular ? "bg-blue-50" : ""}`}>
                          <span className="text-gray-700">{formatLimit(plan.limits[limit])}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Frequently Asked Questions" : "Häufig gestellte Fragen"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en" ? "Got questions? We've got answers." : "Haben Sie Fragen? Wir haben Antworten."}
            </p>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en" ? "Can I change my plan at any time?" : "Kann ich meinen Plan jederzeit ändern?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate the billing accordingly."
                    : "Ja, Sie können Ihren Plan jederzeit upgraden oder downgraden. Änderungen treten sofort in Kraft und wir berechnen die Abrechnung anteilig."}
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en"
                    ? "Do I need a credit card to get started?"
                    : "Benötige ich eine Kreditkarte, um zu beginnen?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "No, you can start with our Free plan immediately without providing any payment information. You only need to add payment details when upgrading to a paid plan."
                    : "Nein, Sie können sofort mit unserem kostenlosen Plan beginnen, ohne Zahlungsinformationen anzugeben. Sie müssen nur Zahlungsdetails hinzufügen, wenn Sie auf einen kostenpflichtigen Plan upgraden."}
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en"
                    ? "What payment methods do you accept?"
                    : "Welche Zahlungsmethoden akzeptieren Sie?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "We accept all major credit cards (Visa, Mastercard, American Express), SEPA direct debit, and bank transfers for yearly plans. All payments are processed securely through Stripe."
                    : "Wir akzeptieren alle gängigen Kreditkarten (Visa, Mastercard, American Express), SEPA-Lastschrift und Banküberweisungen für Jahrespläne. Alle Zahlungen werden sicher über Stripe verarbeitet."}
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en" ? "Is my data secure and backed up?" : "Sind meine Daten sicher und gesichert?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "Absolutely. We use bank-level encryption (AES-256), host all data in secure German data centers, and perform daily automated backups. We're fully GDPR compliant and SOC 2 certified."
                    : "Absolut. Wir verwenden Verschlüsselung auf Bankniveau (AES-256), hosten alle Daten in sicheren deutschen Rechenzentren und führen täglich automatisierte Backups durch. Wir sind vollständig DSGVO-konform und SOC 2 zertifiziert."}
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en" ? "Can I cancel anytime?" : "Kann ich jederzeit kündigen?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "Yes, you can cancel your subscription at any time with just one click. There are no long-term contracts, cancellation fees, or hidden charges. You can also downgrade to our Free plan instead of canceling completely."
                    : "Ja, Sie können Ihr Abonnement jederzeit mit nur einem Klick kündigen. Es gibt keine langfristigen Verträge, Kündigungsgebühren oder versteckte Kosten. Sie können auch auf unseren kostenlosen Plan downgraden, anstatt komplett zu kündigen."}
                </p>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="p-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {language === "en" ? "Do you offer customer support?" : "Bieten Sie Kundensupport an?"}
                </h3>
                <p className="text-gray-600">
                  {language === "en"
                    ? "Yes! Free plan users get email support with 24-48 hour response times. Standard plan users get email + chat support with 12-hour response times. Premium users get priority support with dedicated account managers."
                    : "Ja! Nutzer des kostenlosen Plans erhalten E-Mail-Support mit 24-48 Stunden Antwortzeiten. Standard-Plan-Nutzer erhalten E-Mail + Chat-Support mit 12-Stunden-Antwortzeiten. Premium-Nutzer erhalten Priority-Support mit dedizierten Account-Managern."}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {language === "en" ? "Ready to Get Started?" : "Bereit anzufangen?"}
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            {language === "en"
              ? "Join thousands of restaurants already using our platform to streamline operations and boost revenue."
              : "Schließen Sie sich Tausenden von Restaurants an, die bereits unsere Plattform nutzen, um Abläufe zu optimieren und den Umsatz zu steigern."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <SubscriptionCheckoutButton
              planName="standard"
              billingCycle="monthly"
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3"
            >
              {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </SubscriptionCheckoutButton>
            <Link href="/platform/contact">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 bg-transparent"
              >
                {language === "en" ? "Contact Sales" : "Vertrieb kontaktieren"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">B</span>
                </div>
                <span className="text-xl font-bold">BitePOS</span>
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                {language === "en"
                  ? "The complete restaurant management solution trusted by thousands of restaurants across Germany."
                  : "Die komplette Restaurant-Management-Lösung, der Tausende von Restaurants in ganz Deutschland vertrauen."}
              </p>
              <div className="text-sm text-gray-400">
                {language === "en"
                  ? "GDPR Compliant • German Servers • 24/7 Support"
                  : "DSGVO-konform • Deutsche Server • 24/7 Support"}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">{language === "en" ? "Product" : "Produkt"}</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/platform/features" className="hover:text-white">
                    {language === "en" ? "Features" : "Funktionen"}
                  </Link>
                </li>
                <li>
                  <Link href="/platform/pricing" className="hover:text-white">
                    {language === "en" ? "Pricing" : "Preise"}
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    {language === "en" ? "API" : "API"}
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    {language === "en" ? "Integrations" : "Integrationen"}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">{language === "en" ? "Company" : "Unternehmen"}</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/platform/about" className="hover:text-white">
                    {language === "en" ? "About" : "Über uns"}
                  </Link>
                </li>
                <li>
                  <Link href="/platform/contact" className="hover:text-white">
                    {language === "en" ? "Contact" : "Kontakt"}
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    {language === "en" ? "Privacy" : "Datenschutz"}
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    {language === "en" ? "Terms" : "AGB"}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 BitePOS. {language === "en" ? "All rights reserved." : "Alle Rechte vorbehalten."}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
