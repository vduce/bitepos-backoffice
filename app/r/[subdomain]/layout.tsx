import type React from "react"
import { RestaurantWebsiteProvider } from "@/contexts/restaurant-website-context"
import { LanguageProvider } from "@/contexts/language-context"
import RestaurantWebsiteLayout from "@/components/restaurant-website-layout"

export default async function RestaurantLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params
  
  return (
    <LanguageProvider>
      <RestaurantWebsiteProvider>
        <RestaurantWebsiteLayout subdomain={subdomain}>{children}</RestaurantWebsiteLayout>
      </RestaurantWebsiteProvider>
    </LanguageProvider>
  )
}
