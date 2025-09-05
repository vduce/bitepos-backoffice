"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Globe, Linkedin, Heart } from "lucide-react"
import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import CookiesPopup from "@/components/cookies-popup"

interface RestaurantWebsiteLayoutProps {
  children: React.ReactNode
  subdomain: string
}

export default function RestaurantWebsiteLayout({ children, subdomain }: RestaurantWebsiteLayoutProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { restaurant, loading, error, fetchRestaurantData } = useRestaurantWebsite()
  const { language, setLanguage, t } = useLanguage()
  const [hasInitialized, setHasInitialized] = useState(false)

  // Fetch restaurant data only once when component mounts
  useEffect(() => {
    if (!hasInitialized && subdomain) {
      setHasInitialized(true)
      fetchRestaurantData(subdomain)
    }
  }, [subdomain, fetchRestaurantData, hasInitialized])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  // Format business hours from database
  const formatBusinessHours = () => {
    if (!restaurant?.business_hours) {
      return {
        days: "Monday – Sunday",
        hours: "11:30 - 14:00 ; 17:30 - 22:00",
      }
    }

    try {
      const businessHours = restaurant.business_hours
      const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

      // Check if all days have the same hours
      let allSameHours = true
      let firstDayHours = null

      for (const day of days) {
        const dayHours = businessHours[day]
        if (!dayHours) continue

        const currentHours = {
          morning: dayHours.morning,
          evening: dayHours.evening,
        }

        if (!firstDayHours) {
          firstDayHours = currentHours
        } else {
          // Compare hours
          if (JSON.stringify(firstDayHours) !== JSON.stringify(currentHours)) {
            allSameHours = false
            break
          }
        }
      }

      if (allSameHours && firstDayHours) {
        const hours = []

        if (firstDayHours.morning && !firstDayHours.morning.closed) {
          hours.push(`${firstDayHours.morning.open} - ${firstDayHours.morning.close}`)
        }

        if (firstDayHours.evening && !firstDayHours.evening.closed) {
          hours.push(`${firstDayHours.evening.open} - ${firstDayHours.evening.close}`)
        }

        return {
          days: "Monday – Sunday",
          hours: hours.join(" ; ") || "Closed",
        }
      }

      // If hours are different, return a more complex format (fallback)
      return {
        days: "Monday – Sunday",
        hours: "11:30 - 14:00 ; 17:30 - 22:00",
      }
    } catch (error) {
      console.error("Error formatting business hours:", error)
      return {
        days: "Monday – Sunday",
        hours: "11:30 - 14:00 ; 17:30 - 22:00",
      }
    }
  }

  // Get social media links that have values
  const getSocialMediaLinks = () => {
    if (!restaurant?.social_media) return []

    const socialMediaPlatforms = [
      {
        name: "Facebook",
        url: restaurant.social_media.facebook,
        icon: Facebook,
      },
      {
        name: "Instagram",
        url: restaurant.social_media.instagram,
        icon: Instagram,
      },
      {
        name: "Twitter",
        url: restaurant.social_media.twitter,
        icon: Twitter,
      },
      {
        name: "LinkedIn",
        url: restaurant.social_media.linkedin,
        icon: Linkedin,
      },
    ]

    // Only return platforms that have URLs
    return socialMediaPlatforms.filter((platform) => platform.url && platform.url.trim() !== "")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black overflow-x-hidden">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-white">{t("common.loadingRestaurant")}</p>
        </div>
      </div>
    )
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black overflow-x-hidden">
        <div className="text-center px-4">
          <h1 className="text-2xl font-bold text-white mb-4">{t("common.restaurantNotFound")}</h1>
          <p className="text-gray-400">{t("common.restaurantNotFoundDesc")}</p>
        </div>
      </div>
    )
  }

  // Use clean URLs without /r/subdomain prefix
  const navigation = [
    { name: t("nav.home"), href: "/", key: "home" },
    { name: t("nav.menu"), href: "/menu", key: "menu" },
    { name: t("nav.about"), href: "/about", key: "about" },
    { name: t("nav.gallery"), href: "/gallery", key: "gallery" },
    { name: t("nav.blog"), href: "/blog", key: "blog" },
    { name: t("nav.contact"), href: "/contact", key: "contact" },
  ]

  // Helper function to check if a menu item is active
  const isMenuItemActive = (href: string) => {
    // Extract clean path from pathname (remove /r/subdomain prefix if present)
    let cleanPath = pathname
    if (pathname.startsWith(`/r/${subdomain}`)) {
      cleanPath = pathname.replace(`/r/${subdomain}`, "") || "/"
    }

    if (href === "/") {
      return cleanPath === "/"
    }
    return cleanPath === href || cleanPath.startsWith(href + "/")
  }

  const socialMediaLinks = getSocialMediaLinks()

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      {/* Sticky Header */}
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 w-full",
          isScrolled ? "bg-black/95 backdrop-blur-md border-b border-white/10" : "bg-transparent",
        )}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center min-w-0 flex-shrink-0">
              <Link href="/" onClick={scrollToTop} className="flex items-center space-x-2 sm:space-x-3">
                {restaurant.logo_url ? (
                  <img
                    src={restaurant.logo_url || "/placeholder.svg"}
                    alt={`${restaurant.name} logo`}
                    className="h-8 w-8 sm:h-10 sm:w-10 rounded object-contain flex-shrink-0"
                  />
                ) : (
                  <div className="h-8 w-8 sm:h-10 sm:w-10 rounded bg-primary-500 flex items-center justify-center text-black font-bold text-sm sm:text-lg flex-shrink-0">
                    {restaurant.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-lg sm:text-xl font-serif font-bold text-white tracking-wide truncate block">
                    {restaurant.name}
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6 xl:space-x-8">
              {navigation.map((item) => {
                const isActive = isMenuItemActive(item.href)
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={scrollToTop}
                    className={cn(
                      "text-sm font-medium transition-all duration-300 hover:text-primary-500 relative py-2 uppercase tracking-wider whitespace-nowrap",
                      isActive ? "text-primary-500" : "text-white",
                    )}
                  >
                    {item.name}
                    {isActive && <div className="absolute bottom-0 left-0 right-0 h-px bg-primary-500"></div>}
                  </Link>
                )
              })}
            </nav>

            {/* Right side - Language Switcher and Reservation Button */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 flex-shrink-0">
              {/* Language Switcher */}
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="appearance-none bg-transparent border border-white/20 rounded px-2 py-1 pr-6 text-sm font-medium text-white hover:border-primary-500 focus:outline-none focus:border-primary-500 cursor-pointer"
                >
                  <option value="en" className="bg-black text-white">
                    EN
                  </option>
                  <option value="de" className="bg-black text-white">
                    DE
                  </option>
                </select>
                <Globe className="absolute right-1 top-1/2 transform -translate-y-1/2 h-3 w-3 text-white/60 pointer-events-none" />
              </div>

              <Button
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-4 xl:px-6 py-2 rounded-none transition-all duration-300 hover:shadow-lg uppercase tracking-wider text-xs xl:text-sm whitespace-nowrap"
                asChild
              >
                <Link href="/contact" onClick={scrollToTop}>
                  Reserve Table
                </Link>
              </Button>
            </div>

            {/* Mobile menu button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden text-white hover:text-primary-500 flex-shrink-0"
                >
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full max-w-sm bg-black border-l border-white/10 overflow-y-auto">
                <div className="flex flex-col space-y-6 mt-8 px-2">
                  <div className="text-center pb-6 border-b border-white/10">
                    <h3 className="text-lg font-serif font-bold text-white truncate">{restaurant.name}</h3>
                    <p className="text-sm text-gray-400 mt-1">South Indian Authentic & Fusion Restaurant</p>
                  </div>
                  {navigation.map((item) => {
                    const isActive = isMenuItemActive(item.href)
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => {
                          setMobileMenuOpen(false)
                          scrollToTop()
                        }}
                        className={cn(
                          "text-lg font-medium transition-colors py-2 px-4 rounded uppercase tracking-wider",
                          isActive ? "bg-primary-500/10 text-primary-500" : "text-white hover:bg-white/5",
                        )}
                      >
                        {item.name}
                      </Link>
                    )
                  })}
                  <div className="pt-6 border-t border-white/10">
                    {/* Language Switcher for Mobile */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-white mb-2">Language</label>
                      <div className="relative">
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="w-full appearance-none bg-white/5 border border-white/20 rounded px-3 py-2 pr-8 text-sm font-medium text-white focus:outline-none focus:border-primary-500 cursor-pointer"
                        >
                          <option value="en" className="bg-black text-white">
                            English
                          </option>
                          <option value="de" className="bg-black text-white">
                            Deutsch
                          </option>
                        </select>
                        <Globe className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60 pointer-events-none" />
                      </div>
                    </div>

                    <Button
                      className="w-full bg-primary-500 hover:bg-primary-600 text-black font-semibold py-3 rounded-none uppercase tracking-wider"
                      asChild
                    >
                      <Link href="/contact" onClick={scrollToTop}>
                        Reserve Table
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-16 sm:pt-20 w-full overflow-x-hidden">{children}</main>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 text-white w-full overflow-x-hidden">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            {/* Restaurant Info */}
            <div className="min-w-0">
              <div className="flex items-center space-x-3 mb-6">
                {restaurant.logo_url ? (
                  <img
                    src={restaurant.logo_url || "/placeholder.svg"}
                    alt={`${restaurant.name} logo`}
                    className="h-10 w-10 sm:h-12 sm:w-12 rounded object-contain flex-shrink-0"
                  />
                ) : (
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded bg-primary-500 flex items-center justify-center text-black font-bold text-lg sm:text-xl flex-shrink-0">
                    {restaurant.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-serif font-bold truncate">{restaurant.name}</h3>
                  <p className="text-gray-400 text-sm">South Indian Authentic & Fusion Restaurant </p>
                </div>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed text-sm sm:text-base">
                Experience exceptional cuisine in an elegant atmosphere. We pride ourselves on delivering unforgettable
                dining experiences.
              </p>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-primary-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 text-sm sm:text-base break-words">
                    {restaurant.address}, {restaurant.postal_code} {restaurant.city}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-primary-500 flex-shrink-0" />
                  <span className="text-gray-300 text-sm sm:text-base break-all">{restaurant.phone}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-primary-500 flex-shrink-0" />
                  <span className="text-gray-300 text-sm sm:text-base break-all">{restaurant.email}</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold mb-6 uppercase tracking-wider">Quick Links</h3>
              <ul className="space-y-3">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={scrollToTop}
                      className="text-gray-300 hover:text-primary-500 transition-colors duration-300 uppercase tracking-wide text-sm block"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opening Hours & Social Media */}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold mb-6 uppercase tracking-wider">Opening Hours</h3>
              <div className="space-y-2 text-sm text-gray-300 mb-8">
                <div className="flex items-start space-x-2">
                  <Clock className="h-4 w-4 text-primary-500 mt-0.5 flex-shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <div className="font-medium">{formatBusinessHours().days}</div>
                    <div className="break-words">{formatBusinessHours().hours}</div>
                  </div>
                </div>
              </div>

              {/* Social Media Links - Only show if there are links */}
              {socialMediaLinks.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider">Follow Us</h4>
                  <div className="flex space-x-4">
                    {socialMediaLinks.map((platform) => {
                      const IconComponent = platform.icon
                      return (
                        <a
                          key={platform.name}
                          href={platform.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-primary-500 cursor-pointer transition-colors duration-300"
                          aria-label={`Visit our ${platform.name} page`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 sm:mt-12 pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-gray-400 text-center md:text-left">
              © {new Date().getFullYear()} {restaurant.name}. All rights reserved.
            </p>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <span>Made with</span>
              <Heart className="h-4 w-4 text-red-500 fill-current" />
              <span>in Germany</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Cookies Popup */}
      <CookiesPopup />
    </div>
  )
}
