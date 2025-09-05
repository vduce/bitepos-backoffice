"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { X, Cookie } from "lucide-react"

export default function CookiesPopup() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Check if user has already accepted cookies
    const cookiesAccepted = localStorage.getItem("cookies-accepted")
    if (!cookiesAccepted) {
      // Show popup after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [])

  const acceptCookies = () => {
    localStorage.setItem("cookies-accepted", "true")
    setIsVisible(false)
  }

  const declineCookies = () => {
    localStorage.setItem("cookies-accepted", "false")
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-6 left-6 right-6 md:right-auto md:max-w-md z-50 animate-in slide-in-from-bottom-5 duration-500">
      <div className="bg-black/95 backdrop-blur-md border border-primary-500/30 p-6 shadow-2xl">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <Cookie className="h-6 w-6 text-primary-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">Cookie Notice</h3>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">
              We use cookies to enhance your browsing experience and provide personalized content. By continuing to use
              our website, you agree to our use of cookies.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={acceptCookies}
                className="bg-primary-500 hover:bg-primary-600 text-black font-semibold px-6 py-2 text-sm uppercase tracking-wider transition-all duration-300"
              >
                Accept All
              </Button>
              <Button
                onClick={declineCookies}
                variant="outline"
                className="border-primary-500/30 text-primary-500 hover:bg-primary-500/10 px-6 py-2 text-sm uppercase tracking-wider transition-all duration-300 bg-transparent"
              >
                Decline
              </Button>
            </div>
          </div>
          <button
            onClick={declineCookies}
            className="flex-shrink-0 text-gray-400 hover:text-white transition-colors duration-300"
            aria-label="Close cookie notice"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
