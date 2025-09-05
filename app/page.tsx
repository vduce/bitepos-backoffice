import Head from "next/head";

const pageTitle = "Indefusion - Fine Dining Restaurant Experience";
const pageDescription = "Experience exceptional cuisine at Indefusion. Fine dining restaurant offering exquisite dishes, elegant atmosphere, and unforgettable culinary experiences. Reserve your table today.";

export default function Home() {
  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="Indefusion, fine dining, restaurant, gourmet food, culinary experience, reservations, exceptional cuisine" />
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
        
        <link rel="canonical" content="https://indefusion.com" />
      </Head>
      
      {/* Rest of the existing component JSX remains the same */}
    </>
  );
}
