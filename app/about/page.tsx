import Head from "next/head"

export default function AboutPage() {
  const pageTitle = "About Indefusion - Our Story & Culinary Philosophy"
  const pageDescription = "Learn about Indefusion's story, values, and culinary philosophy. Discover our passion for exceptional cuisine, commitment to quality, and dedication to creating unforgettable dining experiences."

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="Indefusion about, restaurant story, culinary philosophy, fine dining experience, chef background, restaurant values" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#D4AF37" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content="https://images.unsplash.com/photo-1414235077428-338989a2e8c0" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        
        <link rel="canonical" content="https://indefusion.com/about" />
      </Head>
      
      {/* Rest of the existing component JSX remains the same */}
    </>
  )
}
