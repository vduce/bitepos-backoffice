"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Menu, Mail, Phone, MapPin, ArrowRight, MessageSquare, Headphones, Users } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function ContactPage() {
  const { language, setLanguage } = useLanguage()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    subject: "",
    message: "",
  })
  const pathname = usePathname()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleLanguageChange = (newLanguage: "en" | "de") => {
    setLanguage(newLanguage)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission here
    console.log("Form submitted:", formData)
    // Reset form
    setFormData({
      name: "",
      email: "",
      company: "",
      phone: "",
      subject: "",
      message: "",
    })
    alert(
      language === "en"
        ? "Thank you for your message! We'll get back to you soon."
        : "Vielen Dank für Ihre Nachricht! Wir melden uns bald bei Ihnen.",
    )
  }

  const navigation = [
    { name: language === "en" ? "Home" : "Startseite", href: "/platform" },
    { name: language === "en" ? "Features" : "Funktionen", href: "/platform/features" },
    { name: language === "en" ? "Pricing" : "Preise", href: "/platform/pricing" },
    { name: language === "en" ? "About" : "Über uns", href: "/platform/about" },
    { name: language === "en" ? "Contact" : "Kontakt", href: "/platform/contact" },
  ]

  const contactMethods = [
    {
      icon: Mail,
      title: language === "en" ? "Email Support" : "E-Mail-Support",
      description: language === "en" ? "Get help via email" : "Hilfe per E-Mail erhalten",
      contact: "support@bitepos.de",
      availability: language === "en" ? "24/7 Response" : "24/7 Antwort",
    },
    {
      icon: Phone,
      title: language === "en" ? "Phone Support" : "Telefon-Support",
      description: language === "en" ? "Speak with our team" : "Sprechen Sie mit unserem Team",
      contact: "+49 30 12345678",
      availability: language === "en" ? "Mon-Fri 9AM-6PM CET" : "Mo-Fr 9-18 Uhr MEZ",
    },
    {
      icon: MessageSquare,
      title: language === "en" ? "Live Chat" : "Live-Chat",
      description: language === "en" ? "Chat with us instantly" : "Sofort mit uns chatten",
      contact: language === "en" ? "Available on website" : "Verfügbar auf der Website",
      availability: language === "en" ? "Mon-Fri 9AM-6PM CET" : "Mo-Fr 9-18 Uhr MEZ",
    },
  ]

  const offices = [
    {
      city: "Berlin",
      address: "Unter den Linden 1, 10117 Berlin, Germany",
      phone: "+49 30 12345678",
      email: "berlin@bitepos.de",
    },
    {
      city: "München",
      address: "Marienplatz 1, 80331 München, Germany",
      phone: "+49 89 12345678",
      email: "muenchen@bitepos.de",
    },
    {
      city: "Hamburg",
      address: "Speicherstadt 1, 20457 Hamburg, Germany",
      phone: "+49 40 12345678",
      email: "hamburg@bitepos.de",
    },
  ]

  const supportOptions = [
    {
      icon: Headphones,
      title: language === "en" ? "Technical Support" : "Technischer Support",
      description:
        language === "en"
          ? "Get help with technical issues, integrations, and troubleshooting."
          : "Hilfe bei technischen Problemen, Integrationen und Fehlerbehebung erhalten.",
    },
    {
      icon: Users,
      title: language === "en" ? "Sales Inquiry" : "Verkaufsanfrage",
      description:
        language === "en"
          ? "Learn more about our plans, pricing, and how BitePOS can help your restaurant."
          : "Erfahren Sie mehr über unsere Pläne, Preise und wie BitePOS Ihrem Restaurant helfen kann.",
    },
    {
      icon: MessageSquare,
      title: language === "en" ? "General Questions" : "Allgemeine Fragen",
      description:
        language === "en"
          ? "Have questions about features, billing, or need general information."
          : "Haben Sie Fragen zu Funktionen, Abrechnung oder benötigen allgemeine Informationen.",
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
              {language === "en" ? "📞 Get in Touch" : "📞 Kontakt aufnehmen"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {language === "en" ? (
                <>
                  We're Here to
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    Help
                  </span>
                </>
              ) : (
                <>
                  Wir sind da, um zu
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}
                    helfen
                  </span>
                </>
              )}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {language === "en"
                ? "Have questions about BitePOS? Need help getting started? Our team is ready to assist you every step of the way."
                : "Haben Sie Fragen zu BitePOS? Benötigen Sie Hilfe beim Einstieg? Unser Team ist bereit, Sie bei jedem Schritt zu unterstützen."}
            </p>
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Get in Touch" : "Kontakt aufnehmen"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en" ? "Choose the best way to reach us" : "Wählen Sie den besten Weg, uns zu erreichen"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {contactMethods.map((method, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <method.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{method.title}</h3>
                  <p className="text-gray-600 mb-3">{method.description}</p>
                  <p className="font-medium text-gray-900 mb-1">{method.contact}</p>
                  <p className="text-sm text-gray-500">{method.availability}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Support Options */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "How Can We Help?" : "Wie können wir helfen?"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "Select the type of support you need"
                : "Wählen Sie die Art der Unterstützung, die Sie benötigen"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {supportOptions.map((option, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                    <option.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{option.title}</h3>
                  <p className="text-gray-600">{option.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Send Us a Message" : "Senden Sie uns eine Nachricht"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "Fill out the form below and we'll get back to you within 24 hours"
                : "Füllen Sie das untenstehende Formular aus und wir melden uns innerhalb von 24 Stunden bei Ihnen"}
            </p>
          </div>

          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    {language === "en" ? "Full Name" : "Vollständiger Name"} *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={language === "en" ? "Enter your full name" : "Geben Sie Ihren vollständigen Namen ein"}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    {language === "en" ? "Email Address" : "E-Mail-Adresse"} *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder={language === "en" ? "Enter your email address" : "Geben Sie Ihre E-Mail-Adresse ein"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
                    {language === "en" ? "Restaurant/Company Name" : "Restaurant-/Firmenname"}
                  </label>
                  <Input
                    id="company"
                    name="company"
                    type="text"
                    value={formData.company}
                    onChange={handleInputChange}
                    placeholder={
                      language === "en" ? "Enter your restaurant name" : "Geben Sie Ihren Restaurantnamen ein"
                    }
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    {language === "en" ? "Phone Number" : "Telefonnummer"}
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder={language === "en" ? "Enter your phone number" : "Geben Sie Ihre Telefonnummer ein"}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  {language === "en" ? "Subject" : "Betreff"} *
                </label>
                <select
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">{language === "en" ? "Select a subject" : "Wählen Sie einen Betreff"}</option>
                  <option value="sales">{language === "en" ? "Sales Inquiry" : "Verkaufsanfrage"}</option>
                  <option value="support">{language === "en" ? "Technical Support" : "Technischer Support"}</option>
                  <option value="billing">{language === "en" ? "Billing Question" : "Abrechnungsfrage"}</option>
                  <option value="partnership">{language === "en" ? "Partnership" : "Partnerschaft"}</option>
                  <option value="other">{language === "en" ? "Other" : "Sonstiges"}</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  {language === "en" ? "Message" : "Nachricht"} *
                </label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder={
                    language === "en"
                      ? "Tell us how we can help you..."
                      : "Erzählen Sie uns, wie wir Ihnen helfen können..."
                  }
                />
              </div>

              <div className="text-center">
                <Button
                  type="submit"
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-3"
                >
                  {language === "en" ? "Send Message" : "Nachricht senden"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>

      {/* Office Locations */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {language === "en" ? "Our Offices" : "Unsere Büros"}
            </h2>
            <p className="text-xl text-gray-600">
              {language === "en"
                ? "Visit us at one of our locations across Germany"
                : "Besuchen Sie uns an einem unserer Standorte in ganz Deutschland"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {offices.map((office, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl font-semibold text-gray-900">
                    <MapPin className="h-5 w-5 text-blue-600 mr-2" />
                    {office.city}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-3">
                  <p className="text-gray-600">{office.address}</p>
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{office.phone}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>{office.email}</span>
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
            {language === "en" ? "Ready to Get Started?" : "Bereit anzufangen?"}
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            {language === "en"
              ? "Don't wait! Start your free trial today and see how BitePOS can transform your restaurant."
              : "Warten Sie nicht! Starten Sie noch heute Ihre kostenlose Testversion und sehen Sie, wie BitePOS Ihr Restaurant transformieren kann."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3">
                {language === "en" ? "Start Free Trial" : "Kostenlos testen"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 bg-transparent"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              {language === "en" ? "Contact Us First" : "Zuerst kontaktieren"}
            </Button>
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
