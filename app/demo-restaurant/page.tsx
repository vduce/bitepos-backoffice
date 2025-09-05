"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, Smartphone, Globe, Users, Star, Award } from "lucide-react"

export default function DemoRestaurantPage() {
  const features = [
    {
      icon: Globe,
      title: "Multi-Page Website",
      description: "Complete restaurant website with Home, Menu, About, Gallery, and Contact pages",
    },
    {
      icon: Smartphone,
      title: "Mobile Responsive",
      description: "Optimized for all devices with elegant mobile navigation and touch-friendly interface",
    },
    {
      icon: Users,
      title: "Multi-Language Support",
      description: "English and German language support with seamless switching",
    },
    {
      icon: Star,
      title: "Professional Design",
      description: "Modern, elegant design with warm German restaurant atmosphere",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-teal-100 text-teal-800 px-4 py-2">Restaurant Website Demo</Badge>
          <h1 className="text-4xl font-bold text-gray-900 mb-6 font-serif">Gasthaus Zur Alten Mühle</h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience our complete restaurant website system with authentic German cuisine theme, professional design,
            and modern functionality.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-full"
              asChild
            >
              <Link href="/r/gastro">
                <Globe className="mr-2 h-5 w-5" />
                View Live Website
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white font-semibold px-8 py-4 rounded-full bg-transparent"
              asChild
            >
              <Link href="/r/gastro/menu">
                <ExternalLink className="mr-2 h-5 w-5" />
                View Menu Page
              </Link>
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div
                  className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4"
                  style={{ backgroundColor: "#14B8A6" }}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Page Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5 text-teal-600" />
                <span>Home Page</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Hero section, restaurant story, featured dishes, and contact information
              </p>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/r/gastro">
                  Visit Home Page
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Smartphone className="h-5 w-5 text-teal-600" />
                <span>Menu Page</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Complete menu with categories, search functionality, and dish details
              </p>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/r/gastro/menu">
                  View Menu
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-teal-600" />
                <span>About Page</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Restaurant story, team members, values, and awards</p>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/r/gastro/about">
                  Learn About Us
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-teal-600" />
                <span>Gallery Page</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Photo gallery with categories and lightbox functionality</p>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/r/gastro/gallery">
                  View Gallery
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-teal-600" />
                <span>Contact Page</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Contact information, reservation form, and location details</p>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/r/gastro/contact">
                  Contact Us
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Technical Details */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Technical Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Design System</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Primary Color: #374151 (Charcoal Gray)</li>
                  <li>• Secondary Color: #14B8A6 (Teal)</li>
                  <li>• Background: #F9FAFB (Cool White)</li>
                  <li>• Accent: #F97316 (Orange)</li>
                  <li>• Elegant serif fonts for headings</li>
                  <li>• Consistent 16px spacing grid</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Functionality</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Responsive mobile-first design</li>
                  <li>• Smooth scroll navigation</li>
                  <li>• Image lightbox gallery</li>
                  <li>• Contact form with validation</li>
                  <li>• Multi-language support (EN/DE)</li>
                  <li>• Professional food photography</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to explore?</h2>
          <p className="text-gray-600 mb-8">
            Visit the complete restaurant website and experience all the features in action.
          </p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-teal-600 to-orange-500 hover:from-teal-700 hover:to-orange-600 text-white font-semibold px-12 py-4 rounded-full text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            asChild
          >
            <Link href="/r/gastro">
              <Globe className="mr-2 h-5 w-5" />
              Visit Gasthaus Zur Alten Mühle
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
