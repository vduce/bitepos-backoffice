import Head from "next/head"

export default function ContactPage() {
  const pageTitle = "Contact Indefusion - Reservations & Information"
  const pageDescription = "Contact Indefusion for reservations, inquiries, and information. Make a reservation online or call us directly for an exceptional fine dining experience."

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="Indefusion contact, restaurant reservations, dining information, contact information, fine dining reservations" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#D4AF37" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        
        <link rel="canonical" content="https://indefusion.com/contact" />
      </Head>
      
      {/* Rest of the existing component JSX remains the same */}
    </>
  )
}
