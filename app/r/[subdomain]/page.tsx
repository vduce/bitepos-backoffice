import type { Metadata } from 'next'
import RestaurantPageClient from './restaurant-page-client'

interface Restaurant {
  id: string
  name: string
  description?: string
  description_de?: string
  address: string
  city: string
  postal_code: string
  phone: string
  email: string
  cover_image_url?: string
  subdomain: string
  cuisine_type?: string
  latitude?: string
  longitude?: string
}

// Generate metadata for SEO
export async function generateMetadata({ params }: { params: Promise<{ subdomain: string }> }): Promise<Metadata> {
  try {
    const { subdomain } = await params
    
    // Construct the API URL with proper protocol
    let siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    if (!siteUrl.startsWith('http://') && !siteUrl.startsWith('https://')) {
      siteUrl = `https://${siteUrl}`
    }
    
    // Fetch restaurant data for metadata
    const response = await fetch(`${siteUrl}/api/restaurant-website/${subdomain}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return {
        title: 'Restaurant Not Found | Indefusion',
        description: 'The restaurant you are looking for could not be found.'
      }
    }

    const data = await response.json()
    const restaurant: Restaurant = data.restaurant

    if (!restaurant) {
      return {
        title: 'Restaurant Not Found | Indefusion',
        description: 'The restaurant you are looking for could not be found.'
      }
    }

    const pageTitle = `${restaurant.name} - Premium Fine Dining Restaurant in ${restaurant.city} | Indefusion`
    const pageDescription = `Experience exceptional cuisine at ${restaurant.name} in ${restaurant.city}. Award-winning fine dining restaurant offering exquisite dishes, elegant atmosphere, and unforgettable culinary experiences. Book your table today with Indefusion.`

    return {
      title: pageTitle,
      description: pageDescription,
      keywords: `${restaurant.name}, fine dining, restaurant, ${restaurant.city}, gourmet food, culinary experience, reservations, Indefusion`,
      authors: [{ name: 'Indefusion' }],
      creator: 'Indefusion',
      publisher: 'Indefusion',
      robots: 'index, follow',
      openGraph: {
        type: 'website',
        title: pageTitle,
        description: pageDescription,
        images: [
          {
            url: restaurant.cover_image_url || "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
            width: 1200,
            height: 630,
            alt: `${restaurant.name} - Fine Dining Restaurant`
          }
        ],
        siteName: 'Indefusion',
        locale: 'en_US'
      },
      twitter: {
        card: 'summary_large_image',
        title: pageTitle,
        description: pageDescription,
        images: [restaurant.cover_image_url || "https://images.unsplash.com/photo-1414235077428-338989a2e8c0"],
        site: '@Indefusion'
      },
      alternates: {
        canonical: `https://indefusion.com/r/${restaurant.subdomain}`
      },
      other: {
        'theme-color': '#D4AF37'
      }
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
    return {
      title: 'Premium Fine Dining Restaurant | Indefusion',
      description: 'Experience exceptional cuisine in an elegant atmosphere where every dish tells a story of passion and perfection.'
    }
  }
}

export default async function RestaurantHomePage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params
  return <RestaurantPageClient />
}
