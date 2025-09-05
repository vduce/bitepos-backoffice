"use client"

import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Award, Users, Clock, ChefHat, Heart, Star, MapPin } from 'lucide-react'
import Link from "next/link"
import { useEffect } from "react"
import Image from "next/image"
import { useParams } from "next/navigation"
import Script from "next/script"

export default function RestaurantAboutPage() {
  const { restaurant, loading, error, fetchRestaurantData, } = useRestaurantWebsite()
  const params = useParams()
  const subdomain = params.subdomain as string
  const { language, t } = useLanguage()

  // Fetch restaurant data when component mounts
  useEffect(() => {
    if (subdomain && !restaurant && !loading) {
      fetchRestaurantData(subdomain)
    }
  }, [subdomain, restaurant, loading, fetchRestaurantData])

  // Helper function to get localized text
  const getLocalizedText = (englishText: string, germanText?: string | null | undefined) => {
    if (language === "de" && germanText && typeof germanText === "string" && germanText.trim() !== "") {
      return germanText
    }
    return englishText
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">{t("common.loading")}</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">{t("common.restaurantNotFound")}</h1>
          <p className="text-gray-400 mb-4">{error || t("common.restaurantDataError")}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-primary-500 hover:bg-primary-600 text-black"
          >
            {t("common.tryAgain")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Google Analytics */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-3R1SLWWH83"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-3R1SLWWH83');
        `}
      </Script>

      <div className="min-h-screen bg-black">
        {/* Hero Section */}
        <section className="relative py-24 bg-gradient-to-b from-black to-gray-900">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <Link
                href={`/r/${restaurant.subdomain}`}
                className="inline-flex items-center text-primary-500 hover:text-primary-400 transition-colors duration-300 mb-8"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("nav.home")}
              </Link>
              
              <div className="w-16 h-px bg-primary-500 mx-auto mb-6"></div>
              <h1 className="text-5xl md:text-6xl font-serif font-light text-white mb-6 leading-tight">
                {t("about.title")}
                <span className="block text-primary-500 italic">{restaurant.name}</span>
              </h1>
              <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-8">
                {t("about.subtitle")}
              </p>
              <div className="w-16 h-px bg-primary-500 mx-auto"></div>
            </div>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="w-16 h-px bg-primary-500 mb-6"></div>
                <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 leading-tight">
                  {t("about.ourStoryTitle")}
                  <span className="block text-primary-500 italic">{t("about.culinaryExcellence")}</span>
                </h2>
                <p className="text-gray-300 mb-6 leading-relaxed text-lg">
                  {t("about.storyParagraph1").replace("{restaurantName}", restaurant.name)}
                </p>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  {t("about.storyParagraph2")}
                </p>
                <p className="text-gray-300 mb-8 leading-relaxed">
                  {t("about.storyParagraph3")}
                </p>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] relative overflow-hidden rounded-lg">
                  <Image
                    src={restaurant.logo_url || restaurant.cover_image_url || "https://images.unsplash.com/photo-1600891964092-4316c288032e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                    alt={`${restaurant.name} interior`}
                    fill
                    className="object-contain"
                  />
                  <div className="absolute inset-0 bg-black/20"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-primary-500/5 border-t border-primary-500/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="w-16 h-px bg-primary-500 mx-auto mb-6"></div>
              <h2 className="text-4xl md:text-5xl font-serif font-light text-white mb-6">
                {t("about.whatMakesUsTitle")}
                <span className="block text-primary-500 italic">{t("about.special")}</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
                {t("about.featuresSubtitle")}
              </p>
              <div className="w-16 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: ChefHat,
                  title: t("about.expertChefs"),
                  description: t("about.expertChefsDesc")
                },
                {
                  icon: Award,
                  title: t("about.awardWinning"),
                  description: t("about.awardWinningDesc")
                },
                {
                  icon: Heart,
                  title: t("about.freshIngredients"),
                  description: t("about.freshIngredientsDesc")
                },
                {
                  icon: Users,
                  title: t("about.exceptionalService"),
                  description: t("about.exceptionalServiceDesc")
                }
              ].map((feature, index) => (
                <Card key={index} className="bg-gray-900 border-gray-700 text-center group hover:border-primary-500 transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="w-16 h-16 bg-primary-500/10 border-2 border-primary-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-500/20 transition-all duration-300">
                      <feature.icon className="h-8 w-8 text-primary-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-4">{feature.title}</h3>
                    <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Location & Hours Section */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Location */}
              <div>
                <div className="w-16 h-px bg-primary-500 mb-6"></div>
                <h2 className="text-4xl font-serif font-light text-white mb-6">
                  {t("about.visitTitle")}
                  <span className="block text-primary-500 italic">{t("about.ourLocation")}</span>
                </h2>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <MapPin className="h-6 w-6 text-primary-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="text-white font-semibold mb-2">{t("contact.address")}</h3>
                      <p className="text-gray-400">
                        {restaurant.address}<br />
                        {restaurant.postal_code} {restaurant.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <Clock className="h-6 w-6 text-primary-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="text-white font-semibold mb-2">{t("contact.hours")}</h3>
                      <div className="text-gray-400 space-y-1">
                        <p>{t("about.weekdayHours")}</p>
                        <p>{t("about.weekendHours")}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <div className="w-16 h-px bg-primary-500 mb-6"></div>
                <h2 className="text-4xl font-serif font-light text-white mb-6">
                  {t("about.getInTouchTitle")}
                  <span className="block text-primary-500 italic">{t("about.touch")}</span>
                </h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-white font-semibold mb-2">{t("contact.phone")}</h3>
                    <p className="text-gray-400">{restaurant.phone}</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">{t("contact.email")}</h3>
                    <p className="text-gray-400">{restaurant.email}</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">{t("about.cuisineType")}</h3>
                    <p className="text-gray-400">{restaurant.cuisine_type || t("about.fineDining")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary-500/5 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-light text-white mb-6">
              {t("about.experienceTitle")}
              <span className="block text-primary-500 italic">{t("about.excellence")}</span>
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              {t("about.ctaDescription")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-8 py-3 transition-all duration-300"
              >
                <Link href={`/r/${restaurant.subdomain}/contact`}>
                  {t("contact.makeReservation")}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-black bg-transparent px-8 py-3 transition-all duration-300"
              >
                <Link href={`/r/${restaurant.subdomain}/menu`}>
                  {t("hero.viewMenu")}
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
