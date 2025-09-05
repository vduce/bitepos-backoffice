"use client"

import type React from "react"

import { useRestaurantWebsite } from "@/contexts/restaurant-website-context"
import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Phone, Mail, Clock, MapPin, Calendar, Users, CheckCircle, AlertCircle } from "lucide-react"
import { useState } from "react"
import { useParams } from "next/navigation"
import Script from "next/script"

export default function ContactPage() {
  const { restaurant, loading } = useRestaurantWebsite()
  const { language, t } = useLanguage()
  const params = useParams()
  const subdomain = params.subdomain as string
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null
    message: string
  }>({ type: null, message: "" })

  // Helper function to get localized text
  const getLocalizedText = (englishText: string, germanText?: string | null) => {
    if (language === "de" && germanText && germanText.trim() !== "") {
      return germanText
    }
    return englishText
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    // Clear status message when user starts typing
    if (submitStatus.type) {
      setSubmitStatus({ type: null, message: "" })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus({ type: null, message: "" })

    if (!restaurant?.id) {
      setSubmitStatus({
        type: "error",
        message: "Restaurant information not found. Please try again.",
      })
      setIsSubmitting(false)
      return
    }

    // Validate required fields
    if (!formData.name || !formData.email || !formData.phone || !formData.date || !formData.time || !formData.guests) {
      setSubmitStatus({
        type: "error",
        message: "Please fill in all required fields marked with *",
      })
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          restaurant_id: restaurant.id,
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          reservation_date: formData.date,
          reservation_time: formData.time,
          number_of_guests: Number.parseInt(formData.guests),
          special_requests: formData.message || null,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSubmitStatus({
          type: "success",
          message: "Reservation submitted successfully! We will contact you soon to confirm your booking.",
        })
        // Reset form
        setFormData({
          name: "",
          email: "",
          phone: "",
          date: "",
          time: "",
          guests: "",
          message: "",
        })
      } else {
        console.error("Reservation submission failed:", data.error)
        setSubmitStatus({
          type: "error",
          message: "Failed to submit reservation. Please try again or call us directly.",
        })
      }
    } catch (error) {
      console.error("Error submitting reservation:", error)
      setSubmitStatus({
        type: "error",
        message: "Failed to submit reservation. Please try again or call us directly.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format business hours from database
  const formatBusinessHours = () => {
    if (!restaurant?.business_hours) {
      return []
    }

    try {
      // Parse business_hours if it's a string, otherwise use as object
      const businessHours =
        typeof restaurant.business_hours === "string"
          ? JSON.parse(restaurant.business_hours)
          : restaurant.business_hours

      const days = [
        { key: "monday", name: t("days.monday") },
        { key: "tuesday", name: t("days.tuesday") },
        { key: "wednesday", name: t("days.wednesday") },
        { key: "thursday", name: t("days.thursday") },
        { key: "friday", name: t("days.friday") },
        { key: "saturday", name: t("days.saturday") },
        { key: "sunday", name: t("days.sunday") },
      ]

      const formattedHours = []

      for (const day of days) {
        const dayHours = businessHours[day.key]
        if (!dayHours) {
          formattedHours.push({
            day: day.name,
            morning: null,
            evening: null,
            closed: true,
          })
          continue
        }

        const daySchedule = {
          day: day.name,
          morning: null as string | null,
          evening: null as string | null,
          closed: true,
        }

        // Check morning hours
        if (dayHours.morning && !dayHours.morning.closed) {
          daySchedule.morning = `${dayHours.morning.open} - ${dayHours.morning.close}`
          daySchedule.closed = false
        }

        // Check evening hours
        if (dayHours.evening && !dayHours.evening.closed) {
          daySchedule.evening = `${dayHours.evening.open} - ${dayHours.evening.close}`
          daySchedule.closed = false
        }

        formattedHours.push(daySchedule)
      }

      return formattedHours
    } catch (error) {
      console.error("Error formatting business hours:", error)
      return []
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-900"></div>
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-gray-900 rounded"></div>
                ))}
              </div>
              <div className="h-96 bg-gray-900 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Restaurant Not Found</h1>
          <p className="text-gray-400">The restaurant you are looking for could not be found.</p>
        </div>
      </div>
    )
  }

  const businessHours = formatBusinessHours()

  return (
    <>
      {/* Google Analytics */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-3R1SLWWH83" strategy="afterInteractive" />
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
        <div className="relative h-96 flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${restaurant.cover_image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"})`,
            }}
          >
            <div className="absolute inset-0 bg-black/80"></div>
          </div>

          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="w-24 h-px bg-primary-500 mx-auto mb-6"></div>
              <span className="text-primary-500 text-sm uppercase tracking-[0.3em] font-medium">
                {t("contact.title")}
              </span>
              <div className="w-24 h-px bg-primary-500 mx-auto mt-6"></div>
            </div>

            <h1 className="text-5xl md:text-7xl font-serif font-light mb-8 leading-none">
              {t("contact.getInTitle")}
              <span className="block text-primary-500 italic">{t("contact.touch")}</span>
            </h1>

            <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed">
              {t("contact.heroDescription")}
            </p>
          </div>
        </div>

        {/* Contact Content */}
        <section className="py-24 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Contact Information */}
              <div className="space-y-12">
                <div>
                  <div className="mb-8">
                    <div className="w-24 h-px bg-primary-500 mb-6"></div>
                    <h2 className="text-3xl font-serif font-light text-white mb-4">
                      {t("contact.contactInformation")}
                    </h2>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <Phone className="w-6 h-6 text-primary-500 mt-1 flex-shrink-0" />
                      <div>
                        <h3 className="text-white font-medium mb-1">{t("contact.phone")}</h3>
                        <p className="text-gray-300">{restaurant.phone}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <Mail className="w-6 h-6 text-primary-500 mt-1 flex-shrink-0" />
                      <div>
                        <h3 className="text-white font-medium mb-1">{t("contact.email")}</h3>
                        <p className="text-gray-300">{restaurant.email}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <MapPin className="w-6 h-6 text-primary-500 mt-1 flex-shrink-0" />
                      <div>
                        <h3 className="text-white font-medium mb-1">{t("contact.address")}</h3>
                        <p className="text-gray-300">
                          {restaurant.address}
                          <br />
                          {restaurant.postal_code} {restaurant.city}
                          <br />
                          {restaurant.country || "Germany"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Opening Hours */}
                <div>
                  <div className="mb-8">
                    <div className="w-24 h-px bg-primary-500 mb-6"></div>
                    <h2 className="text-3xl font-serif font-light text-white mb-4">{t("contact.hours")}</h2>
                  </div>

                  <div className="space-y-4">
                    {businessHours.length > 0 ? (
                      businessHours.map((daySchedule, index) => (
                        <div key={index} className="flex items-start space-x-4">
                          <Clock className="w-5 h-5 text-primary-500 mt-1 flex-shrink-0" />
                          <div className="flex-1">
                            <h3 className="text-white font-medium">{daySchedule.day}</h3>
                            {daySchedule.closed ? (
                              <p className="text-gray-400">{t("contact.closed")}</p>
                            ) : (
                              <div className="text-gray-300 space-y-1">
                                {daySchedule.morning && (
                                  <p className="text-sm">
                                    {t("contact.lunch")}: {daySchedule.morning}
                                  </p>
                                )}
                                {daySchedule.evening && (
                                  <p className="text-sm">
                                    {t("contact.dinner")}: {daySchedule.evening}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center space-x-4">
                        <Clock className="w-6 h-6 text-primary-500 flex-shrink-0" />
                        <div>
                          <h3 className="text-white font-medium">{t("contact.daily")}</h3>
                          <p className="text-gray-300">{t("contact.callForHours")}</p>
                        </div>
                      </div>
                    )}

                    <div className="mt-6 p-4 border border-primary-500/20 bg-primary-500/5">
                      <p className="text-sm text-gray-300">
                        <strong className="text-primary-400">{t("contact.note")}:</strong> {t("contact.hoursNote")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reservation Form */}
              <div>
                <div className="mb-8">
                  <div className="w-24 h-px bg-primary-500 mb-6"></div>
                  <h2 className="text-3xl font-serif font-light text-white mb-4">{t("contact.makeReservation")}</h2>
                  <p className="text-gray-300">{t("contact.formDescription")}</p>
                </div>

                {/* Status Message */}
                {submitStatus.type && (
                  <div
                    className={`mb-6 p-4 rounded-lg border ${
                      submitStatus.type === "success"
                        ? "bg-green-500/10 border-green-500/30 text-green-400"
                        : "bg-red-500/10 border-red-500/30 text-red-400"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {submitStatus.type === "success" ? (
                        <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      )}
                      <p className="text-sm">{submitStatus.message}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                        {t("contact.fullName")} *
                      </label>
                      <Input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white placeholder-gray-400"
                        placeholder={t("contact.fullNamePlaceholder")}
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                        {t("contact.emailAddress")} *
                      </label>
                      <Input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white placeholder-gray-400"
                        placeholder={t("contact.emailPlaceholder")}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
                      {t("contact.phoneNumber")} *
                    </label>
                    <Input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white placeholder-gray-400"
                      placeholder={t("contact.phonePlaceholder")}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label htmlFor="date" className="block text-sm font-medium text-gray-300 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        {t("contact.date")} *
                      </label>
                      <Input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleInputChange}
                        required
                        min={new Date().toISOString().split("T")[0]}
                        className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
                      />
                    </div>

                    <div>
                      <label htmlFor="time" className="block text-sm font-medium text-gray-300 mb-2">
                        <Clock className="w-4 h-4 inline mr-2" />
                        {t("contact.time")} *
                      </label>
                      <Input
                        type="time"
                        id="time"
                        name="time"
                        value={formData.time}
                        onChange={handleInputChange}
                        required
                        className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
                      />
                    </div>

                    <div>
                      <label htmlFor="guests" className="block text-sm font-medium text-gray-300 mb-2">
                        <Users className="w-4 h-4 inline mr-2" />
                        {t("contact.guests")} *
                      </label>
                      <Input
                        type="number"
                        id="guests"
                        name="guests"
                        value={formData.guests}
                        onChange={handleInputChange}
                        required
                        min="1"
                        max="20"
                        className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white"
                        placeholder="2"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                      {t("contact.specialRequests")}
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      className="bg-gray-900/50 border-white/20 focus:border-primary-500 text-white placeholder-gray-400 resize-none"
                      placeholder={t("contact.specialRequestsPlaceholder")}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-500/50 text-black font-medium py-3 px-8 transition-all duration-300 uppercase tracking-wider"
                  >
                    {isSubmitting ? "Submitting..." : t("contact.submitReservation")}
                  </Button>

                  <p className="text-sm text-gray-400 text-center">{t("contact.requiredFields")}</p>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-20 bg-primary-500/10 border-t border-primary-500/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-serif font-light text-white mb-6">{t("contact.ctaTitle")}</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">{t("contact.ctaDescription")}</p>
            <Button className="bg-primary-500 hover:bg-primary-600 text-black font-medium py-3 px-8 text-lg transition-all duration-300 uppercase tracking-wider">
              {t("contact.callNow")}: {restaurant.phone}
            </Button>
          </div>
        </section>
      </div>
    </>
  )
}
