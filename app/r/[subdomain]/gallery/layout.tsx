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
      title: 'Gallery | Restaurant Not Found | Indefusion',
      description: 'Restaurant gallery not found. Discover fine dining experiences with Indefusion.',
    }
  }

  const title = `Gallery - ${restaurant.name} | Fine Dining Restaurant Photos in ${restaurant.city} | Indefusion`
  const description = `Explore ${restaurant.name}'s stunning gallery showcasing our elegant ambiance, exquisite dishes, and memorable dining experiences in ${restaurant.city}. See what makes our restaurant special. Powered by Indefusion.`

  return {
    title,
    description,
    keywords: `${restaurant.name} gallery, ${restaurant.city} restaurant photos, fine dining ambiance, restaurant interior, food photography, Indefusion`,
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
          alt: `${restaurant.name} Gallery`,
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
      canonical: `https://indefusion.com/r/${restaurant.subdomain}/gallery`,
    },
  }
}

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
