import { Metadata } from 'next'

interface Props {
  params: Promise<{ subdomain: string }>
}

async function getRestaurantData(subdomain: string) {
  try {
    // Construct the API URL with proper protocol
    let siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    if (!siteUrl.startsWith('http://') && !siteUrl.startsWith('https://')) {
      siteUrl = `https://${siteUrl}`
    }
    
    const response = await fetch(`${siteUrl}/api/restaurant-website/${subdomain}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return null
    }
    
    const data = await response.json()
    return data.restaurant
  } catch (error) {
    console.error('Error fetching restaurant data:', error)
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subdomain } = await params
  const restaurant = await getRestaurantData(subdomain)
  
  if (!restaurant) {
    return {
      title: 'Menu | Restaurant Not Found | Indefusion',
      description: 'Restaurant menu not found. Discover fine dining experiences with Indefusion.',
    }
  }

  const title = `Menu - ${restaurant.name} | Fine Dining Restaurant in ${restaurant.city} | Indefusion`
  const description = `Explore ${restaurant.name}'s carefully curated menu featuring chef's signature dishes and seasonal specialties. From appetizers to desserts, discover culinary excellence in ${restaurant.city}. Powered by Indefusion.`

  return {
    title,
    description,
    keywords: `${restaurant.name} menu, fine dining menu, ${restaurant.city} restaurant, gourmet food, chef specials, culinary excellence, Indefusion`,
    authors: [{ name: 'Indefusion' }],
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: 'Indefusion',
      images: [
        {
          url: restaurant.cover_image_url || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0',
          width: 1200,
          height: 630,
          alt: `${restaurant.name} Menu`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      site: '@Indefusion',
    },
    alternates: {
      canonical: `https://indefusion.com/r/${restaurant.subdomain}/menu`,
    },
  }
}

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
