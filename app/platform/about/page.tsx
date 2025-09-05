"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Menu, Users, ArrowRight, Heart, Zap, Shield } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function AboutPage() {
  const { language, setLanguage } = useLanguage()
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

  const values = [
    {
      icon: Heart,
      title: language === "en" ? "Customer First" : "Kunde zuerst",
      description:
        language === "en"
          ? "Every decision we make is guided by what's best for our customers and their success."
          : "Jede Entscheidung, die wir treffen, wird davon geleitet, was für unsere Kunden und ihren Erfolg am besten ist.",
    },
    {
      icon: Zap,
      title: language === "en" ? "Innovation" : "Innovation",
      description:
        language === "en"
          ? "We continuously innovate to stay ahead of industry trends and provide cutting-edge solutions."
          : "Wir innovieren kontinuierlich, um den Branchentrends voraus zu sein und modernste Lösungen zu bieten.",
    },
    {
      icon: Shield,
      title: language === "en" ? "Trust & Security" : "Vertrauen & Sicherheit",
      description:
        language === "en"
          ? "We build trust through transparency, reliability, and the highest security standards."
          : "Wir bauen Vertrauen durch Transparenz, Zuverlässigkeit und höchste Sicherheitsstandards auf.",
    },
    {
      icon: Users,
      title: language === "en" ? "Team Spirit" : "Teamgeist",
      description:
        language === "en"
          ? "We believe in the power of collaboration and supporting each other to achieve great things."
          : "Wir glauben an die Kraft der Zusammenarbeit und daran, sich gegenseitig zu unterstützen, um Großes zu erreichen.",
    },
  ]

  const team = [
    {
      name: "Sarah Mueller",
      role: language === "en" ? "CEO & Co-Founder" : "CEO & Mitgründerin",
      bio:
        language === "en"
          ? "Former restaurant owner with 15+ years in hospitality. Passionate about helping restaurants succeed."
          : "Ehemalige Restaurantbesitzerin mit über 15 Jahren Erfahrung im Gastgewerbe. Leidenschaftlich daran interessiert, Restaurants zum Erfolg zu verhelfen.",
      image: "/placeholder.svg?height=300&width=300",
    },
    {
      name: "Marcus Weber",
      role: language === "en" ? "CTO & Co-Founder" : "CTO & Mitgründer",
      bio:
        language === "en"
          ? "Tech veteran with expertise in scalable systems and restaurant technology solutions."
          : "Tech-Veteran mit Expertise in skalierbaren Systemen und Restaurant-Technologielösungen.",
      image: "/placeholder.svg?height=300&width=300",
    },
    {
      name: "Anna Schmidt",
      role: language === "en" ? "Head of Product" : "Produktleiterin",
      bio:
        language === "en"
          ? "UX expert focused on creating intuitive experiences for restaurant staff and customers."
          : "UX-Expertin, die sich darauf konzentriert, intuitive Erfahrungen für Restaurantpersonal und Kunden zu schaffen.",
      image: "/placeholder.svg?height=300&width=300",
    },
    {
      name: "Klaus Fischer",
      role: language === "en" ? "Head of Customer Success" : "Leiter Kundenerfolg",
      bio:
        language === "en"
          ? "Dedicated to ensuring every customer achieves their goals with our platform."
          : "Engagiert dafür, dass jeder Kunde seine Ziele mit unserer Plattform erreicht.",
      image: "/placeholder.svg?height=300&width=300",
    },
  ]

  const stats = [
    {
      number: "2019",
      label: language === "en" ? "Founded" : "Gegründet",
    },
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
  ]

  const milestones = [
    {
      year: "2019",
      title: language === "en" ? "Company Founded" : "Unternehmen gegründet",
      description:
        language === "en"
          ? "Started with a vision to digitize restaurant operations in Germany."
          : "Begonnen mit der Vision, Restaurantabläufe in Deutschland zu digitalisieren.",
    },
    {
      year: "2020",
      title: language === "en" ? "First 100 Customers" : "Erste 100 Kunden",
      description:
        language === "en"
          ? "Reached our first milestone during the challenging pandemic year."
          : "Erreichten unseren ersten Meilenstein während des herausfordernden Pandemie-Jahres.",
    },
    {
      year: "2021",
      title: language === "en" ? "Series A Funding" : "Series A Finanzierung",
      description:
        language === "en"
          ? "Secured €5M in Series A funding to accelerate growth and development."
          : "Sicherten sich 5 Millionen Euro in Series A Finanzierung, um Wachstum und Entwicklung zu beschleunigen.",
    },
    {
      year: "2022",
      title: language === "en" ? "1,000 Restaurants" : "1.000 Restaurants",
      description:
        language === "en"
          ? "Crossed the 1,000 restaurant milestone and expanded across Germany."
          : "Überschritten den Meilenstein von 1.000 Restaurants und expandierten in ganz Deutschland.",
    },
    {
      year: "2023",
      title: language === "en" ? "AI Integration" : "KI-Integration",
      description:
        language === "en"
          ? "Launched AI-powered analytics and predictive features."
          : "Starteten KI-gestützte Analytik und prädiktive Funktionen.",
    },
    {
      year: "2024",
      title: language === "en" ? "10,000+ Restaurants" : "10.000+ Restaurants",
      description:
        language === "en"
          ? "Became Germany's leading restaurant management platform."
          : "Wurden Deutschlands führende Restaurant-Management-Plattform.",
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
              {language === "en" ? "🏢 About BitePOS" : "🏢 Über BitePOS"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {language === "en" ? (
                <>
                  Empowering Restaurants
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Across Germany
                  </span>
                </>
              ) : (
                <>
                  Restaurants stärken
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    in ganz Deutschland
                  </span>
                </>
              )}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {language === "en"
                ? "We're on a mission to revolutionize the restaurant industry with innovative technology that helps businesses thrive in the digital age."
                : "Wir haben die Mission, die Restaurantbranche mit innovativer Technologie zu revolutionieren, die Unternehmen hilft, im digitalen Zeitalter zu gedeihen."}
            </p>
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

      {/* Mission Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                {language === "en" ? "Our Mission" : "Unsere Mission"}
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                {language === "en"
                  ? "We believe that every restaurant, regardless of size, deserves access to powerful technology that can help them succeed. Our mission is to democratize restaurant technology and make it accessible, affordable, and easy to use."
                  : "Wir glauben, dass jedes Restaurant, unabhängig von der Größe, Zugang zu leistungsstarker Technologie verdient, die ihm zum Erfolg verhelfen kann. Unsere Mission ist es, Restaurant-Technologie zu demokratisieren und sie zugänglich, erschwinglich und einfach zu verwenden zu machen."}
              </p>
              <p className="text-lg text-gray-600">
                {language === "en"
                  ? "Since our founding in 2019, we've helped thousands of restaurants streamline their operations, increase efficiency, and grow their business through innovative technology solutions."
                  : "Seit unserer Gründung im Jahr 2019 haben wir Tausenden von Restaurants geholfen, ihre Abläufe zu optimieren, die Effizienz zu steigern und ihr Geschäft durch innovative Technologielösungen zu erweitern."}
              </p>
            </div>
            <div className="relative">
              <img
                src="/placeholder.svg?height=400&width=600"
                alt="Restaurant technology"
                className="rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Our Values" : "Unsere Werte"}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {language === "en"
                ? "These core values guide everything we do and shape how we build products and serve our customers."
                : "Diese Grundwerte leiten alles, was wir tun, und prägen, wie wir Produkte entwickeln und unsere Kunden bedienen."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <value.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Our Journey" : "Unsere Reise"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "From startup to Germany's leading restaurant platform"
                : "Vom Startup zu Deutschlands führender Restaurant-Plattform"}
            </p>
          </div>
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-600 to-purple-600"></div>
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div key={index} className={`flex items-center ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                  <div className={`w-1/2 ${index % 2 === 0 ? "pr-8 text-right" : "pl-8 text-left"}`}>
                    <Card className="p-6">
                      <CardContent className="p-0">
                        <div className="text-2xl font-bold text-blue-600 mb-2">{milestone.year}</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{milestone.title}</h3>
                        <p className="text-gray-600">{milestone.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="relative z-10">
                    <div className="w-4 h-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                  </div>
                  <div className="w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Meet Our Team" : "Lernen Sie unser Team kennen"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "The passionate people behind BitePOS"
                : "Die leidenschaftlichen Menschen hinter BitePOS"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <img
                    src={member.image || "/placeholder.svg"}
                    alt={member.name}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-blue-600 font-medium mb-3">{member.role}</p>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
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
            {language === "en" ? "Join Our Mission" : "Schließen Sie sich unserer Mission an"}
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            {language === "en"
              ? "Ready to transform your restaurant with technology? Join thousands of restaurants already using BitePOS."
              : "Bereit, Ihr Restaurant mit Technologie zu transformieren? Schließen Sie sich Tausenden von Restaurants an, die bereits BitePOS verwenden."}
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
                {language === "en" ? "Contact Us" : "Kontaktieren Sie uns"}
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
