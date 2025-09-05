"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Menu, Users, BarChart3, Smartphone, CreditCard, Shield, Star, ArrowRight } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function PlatformPage() {
  const { language, setLanguage, t } = useLanguage()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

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

  const features = [
    {
      icon: Menu,
      title: language === "en" ? "Digital Menu Management" : "Digitale Menüverwaltung",
      description:
        language === "en"
          ? "Create and manage your restaurant menu with ease. Update prices, add new items, and organize categories in real-time."
          : "Erstellen und verwalten Sie Ihr Restaurant-Menü mit Leichtigkeit. Aktualisieren Sie Preise, fügen Sie neue Artikel hinzu und organisieren Sie Kategorien in Echtzeit.",
    },
    {
      icon: Users,
      title: language === "en" ? "Staff Management" : "Personalverwaltung",
      description:
        language === "en"
          ? "Manage your team efficiently with role-based access, shift scheduling, and performance tracking."
          : "Verwalten Sie Ihr Team effizient mit rollenbasiertem Zugang, Schichtplanung und Leistungsverfolgung.",
    },
    {
      icon: BarChart3,
      title: language === "en" ? "Advanced Analytics" : "Erweiterte Analytik",
      description:
        language === "en"
          ? "Get detailed insights into your restaurant's performance with comprehensive reports and analytics."
          : "Erhalten Sie detaillierte Einblicke in die Leistung Ihres Restaurants mit umfassenden Berichten und Analysen.",
    },
    {
      icon: Smartphone,
      title: language === "en" ? "QR Code Ordering" : "QR-Code-Bestellung",
      description:
        language === "en"
          ? "Enable contactless ordering with QR codes. Customers can scan, order, and pay directly from their phones."
          : "Ermöglichen Sie kontaktlose Bestellungen mit QR-Codes. Kunden können scannen, bestellen und direkt von ihren Handys bezahlen.",
    },
    {
      icon: CreditCard,
      title: language === "en" ? "Payment Processing" : "Zahlungsabwicklung",
      description:
        language === "en"
          ? "Accept all major payment methods with secure, fast processing and automatic reconciliation."
          : "Akzeptieren Sie alle gängigen Zahlungsmethoden mit sicherer, schneller Verarbeitung und automatischer Abstimmung.",
    },
    {
      icon: Shield,
      title: language === "en" ? "Security & Compliance" : "Sicherheit & Compliance",
      description:
        language === "en"
          ? "Enterprise-grade security with GDPR compliance, data encryption, and regular security audits."
          : "Sicherheit auf Unternehmensniveau mit DSGVO-Konformität, Datenverschlüsselung und regelmäßigen Sicherheitsaudits.",
    },
  ]

  const stats = [
    {
      number: "10,000+",
      label: language === "en" ? "Restaurants" : "Restaurants",
    },
    {
      number: "50M+",
      label: language === "en" ? "Orders Processed" : "Bestellungen verarbeitet",
    },
    {
      number: "99.9%",
      label: language === "en" ? "Uptime" : "Verfügbarkeit",
    },
    {
      number: "24/7",
      label: language === "en" ? "Support" : "Support",
    },
  ]

  const testimonials = [
    {
      name: "Hans Mueller",
      restaurant: "Gasthaus zum Löwen",
      location: "München, Deutschland",
      text:
        language === "en"
          ? "BitePOS has transformed our restaurant operations. The QR ordering system increased our efficiency by 40%."
          : "BitePOS hat unsere Restaurantabläufe transformiert. Das QR-Bestellsystem hat unsere Effizienz um 40% gesteigert.",
      rating: 5,
    },
    {
      name: "Anna Schmidt",
      restaurant: "Café Berliner",
      location: "Berlin, Deutschland",
      text:
        language === "en"
          ? "The analytics dashboard gives us incredible insights. We've optimized our menu and increased profits by 25%."
          : "Das Analytics-Dashboard gibt uns unglaubliche Einblicke. Wir haben unser Menü optimiert und den Gewinn um 25% gesteigert.",
      rating: 5,
    },
    {
      name: "Klaus Weber",
      restaurant: "Brauhaus Frankfurt",
      location: "Frankfurt, Deutschland",
      text:
        language === "en"
          ? "Customer support is outstanding. The team helped us migrate from our old system seamlessly."
          : "Der Kundensupport ist hervorragend. Das Team hat uns beim nahtlosen Wechsel von unserem alten System geholfen.",
      rating: 5,
    },
  ]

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
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
              {language === "en" ? "🚀 New: AI-Powered Analytics" : "🚀 Neu: KI-gestützte Analytik"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {language === "en" ? (
                <>
                  The Complete
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Restaurant
                  </span>
                  <br />
                  Management Solution
                </>
              ) : (
                <>
                  Die komplette
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Restaurant-
                  </span>
                  <br />
                  Management-Lösung
                </>
              )}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {language === "en"
                ? "Streamline your restaurant operations with our all-in-one platform. From digital menus to advanced analytics, everything you need to run a successful restaurant."
                : "Optimieren Sie Ihre Restaurantabläufe mit unserer All-in-One-Plattform. Von digitalen Menüs bis hin zu erweiterten Analysen - alles, was Sie für ein erfolgreiches Restaurant benötigen."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3"
                >
                  {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/platform/features">
                <Button size="lg" variant="outline" className="px-8 py-3 bg-transparent">
                  {language === "en" ? "View Features" : "Funktionen ansehen"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Everything You Need to Succeed" : "Alles, was Sie zum Erfolg brauchen"}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {language === "en"
                ? "Our comprehensive platform provides all the tools and features you need to manage your restaurant efficiently and profitably."
                : "Unsere umfassende Plattform bietet alle Tools und Funktionen, die Sie benötigen, um Ihr Restaurant effizient und profitabel zu führen."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en"
                ? "Trusted by Restaurants Across Germany"
                : "Vertraut von Restaurants in ganz Deutschland"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "See what restaurant owners are saying about BitePOS"
                : "Sehen Sie, was Restaurantbesitzer über BitePOS sagen"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-6">
                <CardContent className="p-0">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4">"{testimonial.text}"</p>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.restaurant}</div>
                    <div className="text-sm text-gray-500">{testimonial.location}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {language === "en" ? "Ready to Transform Your Restaurant?" : "Bereit, Ihr Restaurant zu transformieren?"}
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            {language === "en"
              ? "Join thousands of restaurants already using BitePOS to streamline operations and increase profits."
              : "Schließen Sie sich Tausenden von Restaurants an, die bereits BitePOS verwenden, um Abläufe zu optimieren und Gewinne zu steigern."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3">
                {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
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
