"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Upload,
  Save,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Camera,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"

interface BusinessHours {
  [key: string]: {
    morning?: { open: string; close: string; closed: boolean }
    evening?: { open: string; close: string; closed: boolean }
  }
}

interface SocialMedia {
  facebook?: string
  instagram?: string
  twitter?: string
  linkedin?: string
}

interface RestaurantData {
  id: string
  name: string
  description: string
  address: string
  city: string
  postal_code: string
  phone: string
  email: string
  website: string
  cuisine_type: string
  business_hours: BusinessHours
  social_media: SocialMedia
  logo_url: string
  cover_image_url: string
}

const defaultBusinessHours: BusinessHours = {
  monday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  tuesday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  wednesday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  thursday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  friday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  saturday: {
    morning: { open: "11:00", close: "14:00", closed: false },
    evening: { open: "17:00", close: "22:00", closed: false },
  },
  sunday: {
    morning: { open: "11:00", close: "14:00", closed: true },
    evening: { open: "17:00", close: "22:00", closed: true },
  },
}

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [restaurantData, setRestaurantData] = useState<RestaurantData | null>(null)
  const [logoUploading, setLogoUploading] = useState(false)
  const [coverUploading, setCoverUploading] = useState(false)

  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

  useEffect(() => {
    fetchRestaurantData()
  }, [])

  const fetchRestaurantData = async () => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/settings", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch restaurant data")
      }

      const data = await response.json()
      console.log("Fetched restaurant data:", data)

      // Ensure business_hours has proper structure
      let businessHours = data.business_hours
      if (!businessHours || typeof businessHours !== "object") {
        businessHours = defaultBusinessHours
      } else {
        // Ensure all days exist with proper structure
        days.forEach((day) => {
          if (!businessHours[day]) {
            businessHours[day] = {
              morning: { open: "11:00", close: "14:00", closed: false },
              evening: { open: "17:00", close: "22:00", closed: false },
            }
          } else {
            // Ensure morning and evening exist
            const morning = businessHours[day].morning
            const evening = businessHours[day].evening
            if (!morning) {
              businessHours[day].morning = { open: "11:00", close: "14:00", closed: false }
            }
            if (!evening) {
              businessHours[day].evening = { open: "17:00", close: "22:00", closed: false }
            }
            // Ensure all required fields exist
            if (typeof morning?.closed !== "boolean") {
              businessHours[day].morning.closed = false
            }
            if (typeof evening?.closed !== "boolean") {
              businessHours[day].evening.closed = false
            }
          }
        })
      }

      // Ensure social_media has proper structure
      let socialMedia = data.social_media
      if (!socialMedia || typeof socialMedia !== "object") {
        socialMedia = {}
      }

      setRestaurantData({
        ...data,
        business_hours: businessHours,
        social_media: socialMedia,
        description: data.description || "",
        website: data.website || "",
        cuisine_type: data.cuisine_type || "",
        logo_url: data.logo_url || "",
        cover_image_url: data.cover_image_url || "",
      })
    } catch (error) {
      console.error("Error fetching restaurant data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!restaurantData) return

    setSaving(true)
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(restaurantData),
      })

      if (!response.ok) {
        throw new Error("Failed to save restaurant data")
      }

      const updatedData = await response.json()
      setRestaurantData((prev) => ({ ...prev, ...updatedData }))
      alert("Settings saved successfully!")
    } catch (error) {
      console.error("Error saving restaurant data:", error)
      alert("Failed to save settings. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: keyof RestaurantData, value: any) => {
    if (!restaurantData) return
    setRestaurantData({ ...restaurantData, [field]: value })
  }

  const handleBusinessHoursChange = (day: string, period: "morning" | "evening", field: string, value: any) => {
    if (!restaurantData) return
    const updatedHours = { ...restaurantData.business_hours }
    const periodKey = period
    if (!updatedHours[day]) updatedHours[day] = {}
    if (!updatedHours[day][periodKey]) updatedHours[day][periodKey] = { open: "09:00", close: "17:00", closed: false }
    updatedHours[day][periodKey]![field as keyof (typeof updatedHours)[day][periodKey]] = value
    setRestaurantData({ ...restaurantData, business_hours: updatedHours })
  }

  const handleSocialMediaChange = (platform: keyof SocialMedia, value: string) => {
    if (!restaurantData) return
    const updatedSocialMedia = { ...restaurantData.social_media }
    if (value.trim() === "") {
      delete updatedSocialMedia[platform]
    } else {
      updatedSocialMedia[platform] = value
    }
    setRestaurantData({ ...restaurantData, social_media: updatedSocialMedia })
  }

  const uploadImage = async (file: File, type: "logo" | "cover") => {
    try {
      const setUploading = type === "logo" ? setLogoUploading : setCoverUploading
      setUploading(true)

      console.log(`Starting ${type} upload:`, { name: file.name, size: file.size, type: file.type })

      const formData = new FormData()
      formData.append("file", file)
      formData.append("type", type)

      const response = await fetch("/api/upload-logo", {
        method: "POST",
        body: formData,
      })

      console.log("Upload response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Upload error response:", errorText)
        let errorData
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { error: errorText }
        }
        throw new Error(errorData.error || "Failed to upload image")
      }

      const data = await response.json()
      console.log("Upload success:", data)

      const field = type === "logo" ? "logo_url" : "cover_image_url"
      handleInputChange(field, data.url)

      alert(`${type === "logo" ? "Logo" : "Cover image"} uploaded successfully!`)
    } catch (error) {
      console.error("Error uploading image:", error)
      alert(
        `Failed to upload ${type === "logo" ? "logo" : "cover image"}. ${error instanceof Error ? error.message : "Please try again."}`,
      )
    } finally {
      const setUploading = type === "logo" ? setLogoUploading : setCoverUploading
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!restaurantData) {
    return (
      <DashboardLayout>
        <div className="text-center py-8">
          <p className="text-gray-600">Failed to load restaurant data. Please try again.</p>
          <Button onClick={fetchRestaurantData} className="mt-4">
            Retry
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Restaurant Settings</h1>
            <p className="text-gray-600">Manage your restaurant information and preferences</p>
          </div>
          <Button onClick={handleSave} disabled={saving} className="bg-orange-600 hover:bg-orange-700">
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="hours">Business Hours</TabsTrigger>
            <TabsTrigger value="social">Social Media</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>General Information</CardTitle>
                <CardDescription>Basic information about your restaurant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Restaurant Name</Label>
                    <Input
                      id="name"
                      value={restaurantData.name || ""}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      placeholder="Enter restaurant name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cuisine_type">Cuisine Type</Label>
                    <Select
                      value={restaurantData.cuisine_type || ""}
                      onValueChange={(value) => handleInputChange("cuisine_type", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select cuisine type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="german">German</SelectItem>
                        <SelectItem value="italian">Italian</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="american">American</SelectItem>
                        <SelectItem value="asian">Asian</SelectItem>
                        <SelectItem value="mediterranean">Mediterranean</SelectItem>
                        <SelectItem value="mexican">Mexican</SelectItem>
                        <SelectItem value="indian">Indian</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={restaurantData.description || ""}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Describe your restaurant"
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>How customers can reach you</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        value={restaurantData.phone || ""}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        placeholder="+49 123 456 7890"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={restaurantData.email || ""}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="info@restaurant.com"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="website">Website</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="website"
                      value={restaurantData.website || ""}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      placeholder="https://www.restaurant.com"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="address"
                      value={restaurantData.address || ""}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="Street address"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={restaurantData.city || ""}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postal_code">Postal Code</Label>
                    <Input
                      id="postal_code"
                      value={restaurantData.postal_code || ""}
                      onChange={(e) => handleInputChange("postal_code", e.target.value)}
                      placeholder="12345"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hours">
            <Card>
              <CardHeader>
                <CardTitle>Business Hours</CardTitle>
                <CardDescription>Set your opening hours for each day of the week</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {days.map((day, index) => (
                  <div key={day} className="border rounded-lg p-4">
                    <h3 className="font-semibold text-lg mb-4 flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      {dayNames[index]}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Morning Hours */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-medium">Morning</Label>
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`${day}-morning-closed`} className="text-sm">
                              Closed
                            </Label>
                            <Switch
                              id={`${day}-morning-closed`}
                              checked={restaurantData.business_hours[day]?.morning?.closed || false}
                              onCheckedChange={(checked) =>
                                handleBusinessHoursChange(day, "morning", "closed", checked)
                              }
                            />
                          </div>
                        </div>
                        {!restaurantData.business_hours[day]?.morning?.closed && (
                          <div className="flex space-x-2">
                            <Input
                              type="time"
                              value={restaurantData.business_hours[day]?.morning?.open || "11:00"}
                              onChange={(e) => handleBusinessHoursChange(day, "morning", "open", e.target.value)}
                              className="flex-1"
                            />
                            <span className="flex items-center px-2">to</span>
                            <Input
                              type="time"
                              value={restaurantData.business_hours[day]?.morning?.close || "14:00"}
                              onChange={(e) => handleBusinessHoursChange(day, "morning", "close", e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        )}
                      </div>

                      {/* Evening Hours */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-medium">Evening</Label>
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`${day}-evening-closed`} className="text-sm">
                              Closed
                            </Label>
                            <Switch
                              id={`${day}-evening-closed`}
                              checked={restaurantData.business_hours[day]?.evening?.closed || false}
                              onCheckedChange={(checked) =>
                                handleBusinessHoursChange(day, "evening", "closed", checked)
                              }
                            />
                          </div>
                        </div>
                        {!restaurantData.business_hours[day]?.evening?.closed && (
                          <div className="flex space-x-2">
                            <Input
                              type="time"
                              value={restaurantData.business_hours[day]?.evening?.open || "17:00"}
                              onChange={(e) => handleBusinessHoursChange(day, "evening", "open", e.target.value)}
                              className="flex-1"
                            />
                            <span className="flex items-center px-2">to</span>
                            <Input
                              type="time"
                              value={restaurantData.business_hours[day]?.evening?.close || "22:00"}
                              onChange={(e) => handleBusinessHoursChange(day, "evening", "close", e.target.value)}
                              className="flex-1"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle>Social Media</CardTitle>
                <CardDescription>Connect your social media accounts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="facebook">Facebook</Label>
                    <div className="relative">
                      <Facebook className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="facebook"
                        value={restaurantData.social_media?.facebook || ""}
                        onChange={(e) => handleSocialMediaChange("facebook", e.target.value)}
                        placeholder="https://facebook.com/yourrestaurant"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="instagram">Instagram</Label>
                    <div className="relative">
                      <Instagram className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="instagram"
                        value={restaurantData.social_media?.instagram || ""}
                        onChange={(e) => handleSocialMediaChange("instagram", e.target.value)}
                        placeholder="https://instagram.com/yourrestaurant"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="twitter">Twitter</Label>
                    <div className="relative">
                      <Twitter className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="twitter"
                        value={restaurantData.social_media?.twitter || ""}
                        onChange={(e) => handleSocialMediaChange("twitter", e.target.value)}
                        placeholder="https://twitter.com/yourrestaurant"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <div className="relative">
                      <Linkedin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="linkedin"
                        value={restaurantData.social_media?.linkedin || ""}
                        onChange={(e) => handleSocialMediaChange("linkedin", e.target.value)}
                        placeholder="https://linkedin.com/company/yourrestaurant"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle>Branding</CardTitle>
                <CardDescription>Upload your restaurant logo and cover image for your website banner</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Logo Upload */}
                  <div>
                    <Label className="text-sm font-medium">Restaurant Logo</Label>
                    <div className="mt-2 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6">
                      {restaurantData.logo_url ? (
                        <div className="text-center">
                          <img
                            src={restaurantData.logo_url || "/placeholder.svg"}
                            alt="Restaurant logo"
                            className="h-24 w-24 rounded-full object-cover mx-auto mb-4"
                            onError={(e) => {
                              console.error("Logo image failed to load:", restaurantData.logo_url)
                              e.currentTarget.style.display = "none"
                            }}
                          />
                          <p className="text-sm text-gray-600 mb-2">Current logo</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-sm text-gray-600 mb-2">No logo uploaded</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) uploadImage(file, "logo")
                        }}
                        className="hidden"
                        id="logo-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById("logo-upload")?.click()}
                        disabled={logoUploading}
                        className="mt-2"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {logoUploading ? "Uploading..." : "Upload Logo"}
                      </Button>
                    </div>
                  </div>

                  {/* Cover Image Upload */}
                  <div>
                    <Label className="text-sm font-medium">Cover Image (Website Banner)</Label>
                    <p className="text-xs text-gray-500 mb-2">
                      This image will be used as the banner on your restaurant's homepage
                    </p>
                    <div className="mt-2 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6">
                      {restaurantData.cover_image_url ? (
                        <div className="text-center">
                          <img
                            src={restaurantData.cover_image_url || "/placeholder.svg"}
                            alt="Restaurant cover"
                            className="h-32 w-48 rounded object-cover mx-auto mb-4"
                            onError={(e) => {
                              console.error("Cover image failed to load:", restaurantData.cover_image_url)
                              e.currentTarget.style.display = "none"
                            }}
                          />
                          <p className="text-sm text-gray-600 mb-2">Current cover image</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-sm text-gray-600 mb-2">No cover image uploaded</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) uploadImage(file, "cover")
                        }}
                        className="hidden"
                        id="cover-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById("cover-upload")?.click()}
                        disabled={coverUploading}
                        className="mt-2"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {coverUploading ? "Uploading..." : "Upload Cover"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
