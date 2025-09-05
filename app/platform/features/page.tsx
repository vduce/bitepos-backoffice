"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Menu,
  Users,
  BarChart3,
  Smartphone,
  CreditCard,
  Shield,
  Globe,
  Star,
  ArrowRight,
  Clock,
  Zap,
  Database,
  Headphones,
  Settings,
  TrendingUp,
  FileText,
  Wifi,
  Lock,
  Cloud,
  Truck,
  MessageSquare,
  Calendar,
  ShoppingCart,
} from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function FeaturesPage() {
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

  const featureCategories = [
    {
      title: language === "en" ? "Core Restaurant Management" : "Kern-Restaurant-Management",
      description:
        language === "en" ? "Essential tools for daily operations" : "Wesentliche Tools für den täglichen Betrieb",
      features: [
        {
          icon: Menu,
          title: language === "en" ? "Digital Menu Management" : "Digitale Menüverwaltung",
          description:
            language === "en"
              ? "Create, update, and manage your restaurant menu with drag-and-drop simplicity. Real-time updates across all platforms."
              : "Erstellen, aktualisieren und verwalten Sie Ihr Restaurant-Menü mit Drag-and-Drop-Einfachheit. Echtzeit-Updates auf allen Plattformen.",
        },
        {
          icon: Users,
          title: language === "en" ? "Staff Management" : "Personalverwaltung",
          description:
            language === "en"
              ? "Manage your team with role-based permissions, shift scheduling, and performance tracking."
              : "Verwalten Sie Ihr Team mit rollenbasierten Berechtigungen, Schichtplanung und Leistungsverfolgung.",
        },
        {
          icon: Clock,
          title: language === "en" ? "Table Management" : "Tischverwaltung",
          description:
            language === "en"
              ? "Optimize table turnover with reservation management, waitlist, and real-time table status."
              : "Optimieren Sie die Tischrotation mit Reservierungsmanagement, Warteliste und Echtzeit-Tischstatus.",
        },
        {
          icon: ShoppingCart,
          title: language === "en" ? "Order Management" : "Bestellverwaltung",
          description:
            language === "en"
              ? "Streamline order processing from kitchen to customer with real-time order tracking."
              : "Optimieren Sie die Bestellabwicklung von der Küche zum Kunden mit Echtzeit-Bestellverfolgung.",
        },
      ],
    },
    {
      title: language === "en" ? "Customer Experience" : "Kundenerfahrung",
      description:
        language === "en"
          ? "Enhance customer satisfaction and engagement"
          : "Verbessern Sie Kundenzufriedenheit und -engagement",
      features: [
        {
          icon: Smartphone,
          title: language === "en" ? "QR Code Ordering" : "QR-Code-Bestellung",
          description:
            language === "en"
              ? "Enable contactless ordering with QR codes. Customers scan, browse, order, and pay from their phones."
              : "Ermöglichen Sie kontaktlose Bestellungen mit QR-Codes. Kunden scannen, durchsuchen, bestellen und bezahlen von ihren Handys.",
        },
        {
          icon: CreditCard,
          title: language === "en" ? "Integrated Payments" : "Integrierte Zahlungen",
          description:
            language === "en"
              ? "Accept all major payment methods with secure processing and automatic reconciliation."
              : "Akzeptieren Sie alle gängigen Zahlungsmethoden mit sicherer Verarbeitung und automatischer Abstimmung.",
        },
        {
          icon: Star,
          title: language === "en" ? "Loyalty Program" : "Treueprogramm",
          description:
            language === "en"
              ? "Build customer loyalty with points, rewards, and personalized offers."
              : "Bauen Sie Kundenloyalität mit Punkten, Belohnungen und personalisierten Angeboten auf.",
        },
        {
          icon: MessageSquare,
          title: language === "en" ? "Customer Feedback" : "Kundenfeedback",
          description:
            language === "en"
              ? "Collect and analyze customer feedback to improve service quality."
              : "Sammeln und analysieren Sie Kundenfeedback, um die Servicequalität zu verbessern.",
        },
      ],
    },
    {
      title: language === "en" ? "Business Intelligence" : "Business Intelligence",
      description:
        language === "en"
          ? "Data-driven insights for better decisions"
          : "Datengesteuerte Einblicke für bessere Entscheidungen",
      features: [
        {
          icon: BarChart3,
          title: language === "en" ? "Advanced Analytics" : "Erweiterte Analytik",
          description:
            language === "en"
              ? "Get detailed insights with sales reports, customer analytics, and performance metrics."
              : "Erhalten Sie detaillierte Einblicke mit Verkaufsberichten, Kundenanalysen und Leistungsmetriken.",
        },
        {
          icon: TrendingUp,
          title: language === "en" ? "Sales Forecasting" : "Verkaufsprognose",
          description:
            language === "en"
              ? "Predict future sales trends and optimize inventory with AI-powered forecasting."
              : "Prognostizieren Sie zukünftige Verkaufstrends und optimieren Sie das Inventar mit KI-gestützten Prognosen.",
        },
        {
          icon: FileText,
          title: language === "en" ? "Custom Reports" : "Benutzerdefinierte Berichte",
          description:
            language === "en"
              ? "Create custom reports tailored to your business needs with drag-and-drop builder."
              : "Erstellen Sie benutzerdefinierte Berichte, die auf Ihre Geschäftsanforderungen zugeschnitten sind, mit Drag-and-Drop-Builder.",
        },
        {
          icon: Database,
          title: language === "en" ? "Inventory Management" : "Lagerverwaltung",
          description:
            language === "en"
              ? "Track inventory levels, set alerts, and automate reordering to prevent stockouts."
              : "Verfolgen Sie Lagerbestände, setzen Sie Warnungen und automatisieren Sie Nachbestellungen, um Lagerausfälle zu verhindern.",
        },
      ],
    },
    {
      title: language === "en" ? "Technology & Integration" : "Technologie & Integration",
      description:
        language === "en"
          ? "Modern technology stack and seamless integrations"
          : "Moderner Technologie-Stack und nahtlose Integrationen",
      features: [
        {
          icon: Cloud,
          title: language === "en" ? "Cloud-Based Platform" : "Cloud-basierte Plattform",
          description:
            language === "en"
              ? "Access your restaurant data from anywhere with our secure, scalable cloud infrastructure."
              : "Greifen Sie von überall auf Ihre Restaurantdaten zu mit unserer sicheren, skalierbaren Cloud-Infrastruktur.",
        },
        {
          icon: Wifi,
          title: language === "en" ? "Offline Mode" : "Offline-Modus",
          description:
            language === "en"
              ? "Continue operations even without internet connection. Data syncs automatically when reconnected."
              : "Setzen Sie den Betrieb auch ohne Internetverbindung fort. Daten werden automatisch synchronisiert, wenn wieder verbunden.",
        },
        {
          icon: Settings,
          title: language === "en" ? "API Integration" : "API-Integration",
          description:
            language === "en"
              ? "Connect with third-party services and existing systems through our comprehensive API."
              : "Verbinden Sie sich mit Drittanbieterdiensten und bestehenden Systemen über unsere umfassende API.",
        },
        {
          icon: Truck,
          title: language === "en" ? "Delivery Integration" : "Lieferintegration",
          description:
            language === "en"
              ? "Seamlessly integrate with popular delivery platforms like Uber Eats, DoorDash, and more."
              : "Nahtlose Integration mit beliebten Lieferplattformen wie Uber Eats, DoorDash und mehr.",
        },
      ],
    },
    {
      title: language === "en" ? "Security & Compliance" : "Sicherheit & Compliance",
      description:
        language === "en"
          ? "Enterprise-grade security and compliance"
          : "Sicherheit und Compliance auf Unternehmensniveau",
      features: [
        {
          icon: Shield,
          title: language === "en" ? "Data Security" : "Datensicherheit",
          description:
            language === "en"
              ? "Bank-level encryption, secure data centers, and regular security audits protect your data."
              : "Verschlüsselung auf Bankniveau, sichere Rechenzentren und regelmäßige Sicherheitsaudits schützen Ihre Daten.",
        },
        {
          icon: Lock,
          title: language === "en" ? "GDPR Compliance" : "DSGVO-Konformität",
          description:
            language === "en"
              ? "Fully compliant with GDPR and German data protection laws with data hosted in Germany."
              : "Vollständig konform mit DSGVO und deutschen Datenschutzgesetzen mit in Deutschland gehosteten Daten.",
        },
        {
          icon: Users,
          title: language === "en" ? "Role-Based Access" : "Rollenbasierter Zugang",
          description:
            language === "en"
              ? "Control access with granular permissions and role-based security for your team."
              : "Kontrollieren Sie den Zugang mit granularen Berechtigungen und rollenbasierter Sicherheit für Ihr Team.",
        },
        {
          icon: Calendar,
          title: language === "en" ? "Audit Trail" : "Audit-Trail",
          description:
            language === "en"
              ? "Complete audit trail of all system activities for compliance and security monitoring."
              : "Vollständiger Audit-Trail aller Systemaktivitäten für Compliance und Sicherheitsüberwachung.",
        },
      ],
    },
    {
      title: language === "en" ? "Support & Training" : "Support & Schulung",
      description:
        language === "en"
          ? "Comprehensive support and training resources"
          : "Umfassende Support- und Schulungsressourcen",
      features: [
        {
          icon: Headphones,
          title: language === "en" ? "24/7 Support" : "24/7 Support",
          description:
            language === "en"
              ? "Round-the-clock support via phone, email, and live chat in German and English."
              : "Rund-um-die-Uhr-Support per Telefon, E-Mail und Live-Chat auf Deutsch und Englisch.",
        },
        {
          icon: Zap,
          title: language === "en" ? "Quick Setup" : "Schnelle Einrichtung",
          description:
            language === "en"
              ? "Get up and running in minutes with our guided setup wizard and migration tools."
              : "Seien Sie in Minuten einsatzbereit mit unserem geführten Setup-Assistenten und Migrationswerkzeugen.",
        },
        {
          icon: Globe,
          title: language === "en" ? "Training Resources" : "Schulungsressourcen",
          description:
            language === "en"
              ? "Comprehensive training materials, video tutorials, and webinars for your team."
              : "Umfassende Schulungsmaterialien, Video-Tutorials und Webinare für Ihr Team.",
        },
        {
          icon: Users,
          title: language === "en" ? "Dedicated Account Manager" : "Dedicated Account Manager",
          description:
            language === "en"
              ? "Enterprise customers get a dedicated account manager for personalized support."
              : "Enterprise-Kunden erhalten einen dedizierten Account Manager für personalisierten Support.",
        },
      ],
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
              {language === "en" ? "🚀 Complete Feature Set" : "🚀 Vollständiges Feature-Set"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {language === "en" ? (
                <>
                  Powerful Features for
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Modern
                  </span>
                  <br />
                  Restaurants
                </>
              ) : (
                <>
                  Leistungsstarke Features für
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    moderne
                  </span>
                  <br />
                  Restaurants
                </>
              )}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {language === "en"
                ? "Discover all the features that make BitePOS the complete restaurant management solution. From basic operations to advanced analytics, we've got you covered."
                : "Entdecken Sie alle Features, die BitePOS zur kompletten Restaurant-Management-Lösung machen. Von grundlegenden Abläufen bis hin zu erweiterten Analysen - wir haben alles abgedeckt."}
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
              <Link href="/platform/pricing">
                <Button size="lg" variant="outline" className="px-8 py-3 bg-transparent">
                  {language === "en" ? "View Pricing" : "Preise ansehen"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Sections */}
      {featureCategories.map((category, categoryIndex) => (
        <section key={categoryIndex} className={categoryIndex % 2 === 0 ? "py-20 bg-white" : "py-20 bg-gray-50"}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{category.title}</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">{category.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {category.features.map((feature, index) => (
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
      ))}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {language === "en" ? "Ready to Experience All Features?" : "Bereit, alle Features zu erleben?"}
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            {language === "en"
              ? "Start your free trial today and discover how BitePOS can transform your restaurant operations."
              : "Starten Sie noch heute Ihre kostenlose Testversion und entdecken Sie, wie BitePOS Ihre Restaurantabläufe transformieren kann."}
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
