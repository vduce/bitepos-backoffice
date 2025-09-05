"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "de"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.menu": "Menu",
    "nav.about": "About",
    "nav.gallery": "Gallery",
    "nav.contact": "Contact",
    "nav.blog": "Blog",
    language: "Language",

    // Common
    "common.loading": "Loading...",
    "common.loadingRestaurant": "Loading restaurant...",
    "common.restaurantNotFound": "Restaurant Not Found",
    "common.restaurantNotFoundDesc": "The restaurant you're looking for doesn't exist or has been removed.",

    // Hero Section
    "hero.welcome": "Welcome to",
    "hero.welcomeTo": "Welcome to INDE FUSION –",
    "hero.tagline": "South Indian Authentic & Fusion Restaurant",
    "hero.description": "Experience the finest cuisine crafted with passion and served with love",
    "hero.defaultDescription": "Taste knows no boundaries",
    "hero.viewMenu": "View Menu",
    "hero.orderNow": "Order Now",
    "hero.makeReservation": "Make Reservation",

    // Home Page
    "home.quickInfo": "Quick Info",
    "home.ourStory": "Chef's – Signature Dishes",
    "home.ourStoryDescription":
      "The idea behind INDE FUSION didn't emerge in a boardroom — it was born in a kitchen filled with the aroma of home-cooked meals, the sound of sizzling spices, and the joy of sharing food with loved ones. As passionate food enthusiasts with roots in Indian cuisine and a deep appreciation for global flavors, we envisioned a space where tradition could meet experimentation — where the boldness of Indian spices could harmonize with the comfort of Italian pasta and the hearty soul of German dishes.\n\nThis dream became INDE FUSION — a culinary destination for those who crave something truly different, delicious, and made with love.",
    "home.missionTitle": "Our Philosophy",
    "home.missionDescription":
      "At INDE FUSION, food is more than just nourishment — it's a passionate journey of flavor, culture, and creativity. Born out of a deep-rooted love for cooking and a vision to unite diverse culinary traditions, INDE FUSION was created with one goal in mind: to offer a bold and unforgettable dining experience where authenticity meets innovation.\n\nWe bring you a one-of-a-kind blend of Indian, German, and Italian pasta cuisines, thoughtfully fused together with aromatic spices, fresh ingredients, and a dedication to quality that you can taste in every bite.",
    "home.gallery": "Gallery",
    "home.galleryDesc": "Take a glimpse into our restaurant's atmosphere and delicious dishes",
    "home.testimonials": "What Our Customers Say",
    "home.testimonialsDesc": "Read what our valued customers have to say about their dining experience",
    "home.readyToDine": "Ready to Dine With Us?",
    "home.readyToDineDesc": "Book your table now and experience our exceptional cuisine and service",

    // Perfect for Every Occasion Section
    "home.perfectForEveryOccasion": "Perfect for Every Occasion",
    "home.dineIn": "Dine-In",
    "home.dineInDesc": "Enjoy a cozy, vibrant atmosphere with attentive service.",
    "home.takeawayDelivery": "Takeaway & Delivery",
    "home.takeawayDeliveryDesc": "Get your favorite fusion meals delivered hot and fresh.",
    "home.catering": "Catering",
    "home.cateringDesc": "Hosting an event? Let us cater a memorable meal that your guests won't forget.",

    // Join the Fusion Movement Section
    "home.joinFusionMovement": "Join the FUSION Movement",
    "home.joinFusionMovementDesc1":
      "If you're ready to explore bold flavors, discover creative pairings, and experience a dining concept unlike any other, then INDE FUSION is the place for you.",
    "home.joinFusionMovementDesc2": "Come taste the difference passion makes.",
    "home.joinFusionMovementDesc3": "Taste the world, one bite at a time — only at INDE FUSION.",

    // About Page
    "about.title": "About Us",
    "about.description":
      "We are passionate about bringing you the finest culinary experience with authentic flavors and exceptional service.",
    "about.subtitle":
      "Discover the story behind our passion for exceptional cuisine and unforgettable dining experiences",
    "about.ourStory": "Our Story",
    "about.ourStoryP1":
      "Founded in 2010, {restaurantName} began as a dream to create a dining destination that celebrates both tradition and innovation. Our journey started with a simple belief: that great food brings people together and creates lasting memories.",
    "about.ourStoryP2":
      "What started as a small family restaurant has grown into a beloved culinary destination, known for our commitment to quality ingredients, exceptional service, and warm hospitality. Every dish tells a story, and every meal is crafted with passion and precision.",
    "about.ourStoryP3":
      "Today, we continue to honor our roots while embracing new culinary adventures, always striving to exceed our guests' expectations and create moments of pure dining bliss.",
    "about.ourMission": "Our Mission",
    "about.ourMissionP1":
      "Our mission is to provide an exceptional dining experience that delights all the senses. We are committed to using the finest ingredients, supporting local suppliers, and maintaining the highest standards of culinary excellence.",
    "about.ourMissionP2":
      "We believe that dining is more than just eating – it's about connection, celebration, and creating memories that last a lifetime. Our team is dedicated to making every visit special, whether you're joining us for an intimate dinner or a grand celebration.",
    "about.ourMissionP3":
      "Sustainability and community are at the heart of what we do. We source locally whenever possible and strive to minimize our environmental impact while maximizing the positive impact we have on our community.",
    "about.ourValues": "Our Values",
    "about.excellence": "Excellence",
    "about.excellenceDesc": "We strive for perfection in every dish, every service, and every interaction.",
    "about.passion": "Passion",
    "about.passionDesc": "Our love for food and hospitality drives everything we do.",
    "about.community": "Community",
    "about.communityDesc": "We believe in supporting our local community and bringing people together.",
    "about.tradition": "Tradition",
    "about.traditionDesc": "We honor culinary traditions while embracing innovation and creativity.",
    "about.meetOurTeam": "Meet Our Team",
    "about.chefHans": "Chef Hans Mueller",
    "about.executiveChef": "Executive Chef",
    "about.chefHansDesc":
      "With over 15 years of culinary experience, Chef Hans brings authentic flavors and innovative techniques to every dish.",
    "about.mariaSous": "Maria Schmidt",
    "about.sousChef": "Sous Chef",
    "about.mariaSousDesc":
      "Maria's passion for fresh ingredients and creative presentation makes every plate a work of art.",
    "about.klausManager": "Klaus Weber",
    "about.restaurantManager": "Restaurant Manager",
    "about.klausManagerDesc":
      "Klaus ensures every guest receives exceptional service and has a memorable dining experience.",
    "about.experienceOurStory": "Experience Our Story",
    "about.experienceDesc":
      "Join us for an unforgettable dining experience where every meal tells a story and every guest becomes part of our family.",
    "about.makeReservation": "Make a Reservation",

    // About page features
    "about.expertChefs": "Master Chefs",
    "about.expertChefsDesc": "Our culinary team brings decades of experience and passion to every dish",
    "about.awardWinning": "Award Winning",
    "about.awardWinningDesc": "Recognized for excellence in cuisine, service, and dining experience",
    "about.freshIngredients": "Fine Wines",
    "about.freshIngredientsDesc": "Carefully curated wine selection to complement every meal perfectly",
    "about.exceptionalService": "Exceptional Service",
    "about.exceptionalServiceDesc": "Our dedicated staff ensures every guest feels welcomed and valued",

    // Menu Page
    "menu.title": "Our Menu",
    "menu.subtitle": "Discover our most celebrated creations, each dish a masterpiece of flavor and presentation",
    "menu.viewFullMenu": "View Full Menu",
    "menu.allCategories": "All Categories",
    "menu.searchPlaceholder": "Search menu items...",
    "menu.noItemsFound": "No menu items found",
    "menu.price": "Price",

    // Gallery Page
    "gallery.title": "Gallery",
    "gallery.subtitle": "Take a visual journey through our restaurant",
    "gallery.all": "All",
    "gallery.noImagesFound": "No images found for this category",

    // Contact Page
    "contact.title": "Contact Us",
    "contact.subtitle": "Get in touch with us for reservations and inquiries",
    "contact.address": "Address",
    "contact.phone": "Phone",
    "contact.email": "Email",
    "contact.hours": "Opening Hours",
    "contact.getInTouch": "Get In Touch",
    "contact.makeReservation": "Make a Reservation",
    "contact.fullName": "Full Name",
    "contact.emailAddress": "Email Address",
    "contact.phoneNumber": "Phone Number",
    "contact.date": "Date",
    "contact.time": "Time",
    "contact.guests": "Guests",
    "contact.specialRequests": "Special Requests",
    "contact.specialRequestsPlaceholder": "Any dietary restrictions, special occasions, or other requests...",
    "contact.submitReservation": "Make a Reservation",
    "contact.submitting": "Submitting...",
    "contact.thankYou": "Thank You!",
    "contact.reservationSuccess":
      "Your reservation request has been submitted successfully. We'll contact you shortly to confirm your booking.",
    "contact.whyChooseUs": "Why Choose Us?",
    "contact.capacity": "Capacity",
    "contact.capacityDesc": "We can accommodate groups from 1 to 20 guests with advance booking",
    "contact.reservations": "Reservations",
    "contact.reservationsDesc": "Book your table online or call us directly. We recommend booking 24 hours in advance",
    "contact.specialEvents": "Special Events",
    "contact.specialEventsDesc": "We cater to special occasions, private parties, and corporate events",

    "contact.info1": "Reservations are recommended, especially for dinner service",
    "contact.info2": "We accommodate dietary restrictions with advance notice",
    "contact.info3": "Private dining rooms available for special events",
    "contact.info4": "Valet parking available during dinner hours",

    // Features
    "features.whatMakesUsUnique": "What Makes Us Unique",
    "features.subtitle": "Discover what makes our restaurant special",
    "features.authenticityWithTwist": "Authenticity with a Twist",
    "features.authenticityWithTwistDesc":
      "Every dish at INDE FUSION starts with authentic recipes — whether it's the robust curry base of an Indian classic, the creamy richness of Italian Alfredo, or the rustic heartiness of German bratwurst flavors. But we don't stop there. We creatively infuse these traditional recipes with exotic spices and culinary techniques from across cultures to bring you fusion dishes that feel both familiar and excitingly new.",
    "features.freshHighQualityIngredients": "Fresh, High-Quality Ingredients",
    "features.freshHighQualityIngredientsDesc":
      "We believe great food starts with great ingredients. That's why we source only the freshest vegetables, high-quality proteins, premium spices, and handcrafted pasta to create meals that are as nutritious as they are flavorful. No shortcuts, no compromises — just real food, made fresh every day.",
    "features.globallyInspiredLocallyLoved": "Globally Inspired, Locally Loved",
    "features.globallyInspiredLocallyLovedDesc":
      "Whether you're craving a classic Chicken Tikka Masala with penne pasta, a creamy Butter Chicken Lasagna, or a zesty fusion of Bratwurst with Indian chutneys, our menu is crafted to surprise and delight. INDE FUSION is where East meets West in the most delicious way possible, offering something for every palate.",
    "features.spiceLevelsThatSuitYou": "Spice Levels that Suit You",
    "features.spiceLevelsThatSuitYouDesc":
      "From mild and comforting to bold and fiery, our dishes are customizable to your preferred spice level. Whether you're new to Indian cuisine or a spice aficionado, you're in control of the heat.\n\nAt Indefusion, we believe that great flavor starts with great ingredients. That's why we use only premium-quality spices, carefully sourced and brought directly from India. Handpicked for their aroma, freshness, and purity, our spices are the heart of every dish we create — delivering a true taste of tradition with every bite.",

    // Footer
    "footer.quickLinks": "Quick Links",
    "footer.businessHours": "Business Hours",
    "footer.followUs": "Follow Us",
    "footer.allRightsReserved": "All rights reserved",
    "footer.poweredBy": "Powered by BitePOS",
    "footer.madeWith": "Made with ❤️ in Germany",
    "footer.rights": "All rights reserved",
    "footer.description":
      "At INDE FUSION, food is more than just nourishment — it's a passionate journey of flavor, culture, and creativity.",

    // Additional About page translations
    "about.backToRestaurant": "Back to Restaurant",
    "about.ourStoryTitle": "Our Story of",
    "about.culinaryExcellence": "Culinary Excellence",
    "about.storyParagraph1": "At {restaurantName}, we believe that dining is more than just a meal—it's an experience that engages all your senses. Our passionate chefs craft each dish with precision, using only the finest locally-sourced ingredients.",
    "about.storyParagraph2": "From our elegant ambiance to our exceptional service, every detail is carefully curated to create unforgettable moments for our guests. Join us on a culinary journey that celebrates tradition while embracing innovation.",
    "about.storyParagraph3": "Our commitment to excellence has earned us recognition from food critics and loyal patrons alike. We continue to push the boundaries of fine dining while staying true to our core values of quality, creativity, and hospitality.",
    "about.whatMakesUsTitle": "What Makes Us",
    "about.special": "Special",
    "about.featuresSubtitle": "Discover the elements that set us apart and make every visit a memorable experience",
    "about.expertChefs": "Master Chefs",
    "about.expertChefsDesc": "Our culinary team brings decades of experience and passion to every dish",
    "about.awardWinning": "Award Winning",
    "about.awardWinningDesc": "Recognized for excellence in cuisine, service, and dining experience",
    "about.freshIngredients": "Fine Wines",
    "about.freshIngredientsDesc": "Carefully curated wine selection to complement every meal perfectly",
    "about.exceptionalService": "Exceptional Service",
    "about.exceptionalServiceDesc": "Our dedicated staff ensures every guest feels welcomed and valued",
    "about.visitTitle": "Visit",
    "about.ourLocation": "Our Location",
    "about.weekdayHours": "Monday - Friday: 11:00 AM - 3:00 PM, 6:00 PM - 11:00 PM",
    "about.weekendHours": "Saturday - Sunday: 11:00 AM - 11:00 PM",
    "about.getInTouchTitle": "Get in",
    "about.touch": "Touch",
    "about.cuisineType": "Cuisine Type",
    "about.fineDining": "Fine Dining",
    "about.experienceTitle": "Experience",
    "about.excellence": "Excellence",
    "about.ctaDescription": "Ready to embark on a culinary journey? Make a reservation today and discover what makes us special.",

    // Additional Contact page translations
    "contact.getInTitle": "Get in",
    "contact.touch": "Touch",
    "contact.heroDescription": "Reserve your table or reach out to us for any inquiries. We're here to make your dining experience exceptional.",
    "contact.contactInformation": "Contact Information",
    "contact.closed": "Closed",
    "contact.lunch": "Lunch",
    "contact.dinner": "Dinner",
    "contact.daily": "Open Daily",
    "contact.callForHours": "Please call for current opening hours",
    "contact.note": "Note",
    "contact.hoursNote": "Opening hours may vary on holidays. Please call ahead for large groups or special events.",
    "contact.importantInformation": "Important Information",
    "contact.reservationsRecommended": "Reservations are recommended, especially for dinner service",
    "contact.dietaryRestrictions": "We accommodate dietary restrictions with advance notice",
    "contact.privateDining": "Private dining rooms available for special events",
    "contact.valetParking": "Valet parking available during dinner hours",
    "contact.formDescription": "Fill out the form below and we'll get back to you within 24 hours to confirm your reservation.",
    "contact.fullNamePlaceholder": "Your full name",
    "contact.emailPlaceholder": "your@email.com",
    "contact.phonePlaceholder": "+49 123 456 7890",
    "contact.requiredFields": "* Required fields. We'll confirm your reservation within 24 hours.",
    "contact.ctaTitle": "Ready for an Unforgettable Experience?",
    "contact.ctaDescription": "Join us for an evening of exceptional cuisine, warm hospitality, and memories that will last a lifetime.",
    "contact.callNow": "Call Now",

    // Days of the week
    "days.monday": "Monday",
    "days.tuesday": "Tuesday",
    "days.wednesday": "Wednesday",
    "days.thursday": "Thursday",
    "days.friday": "Friday",
    "days.saturday": "Saturday",
    "days.sunday": "Sunday",

    // Restaurant Page
    "restaurant.specialOffers": "🎉 Special Offers 🎉",
    "restaurant.todaysSpecial": "🌟 Today's Special 🌟",
    "restaurant.special": "Special",
    "restaurant.todays": "Today's",
    "restaurant.offers": "Offers",
    "restaurant.new": "NEW!",
    "restaurant.offersCount": "OFFERS!",
    "restaurant.chefSignature": "Chef's Signature",
    "restaurant.dishes": "Dishes",
    "restaurant.chefSignatureDesc": "Discover our most celebrated dishes, crafted with passion and the finest ingredients",
    "restaurant.loadingFeaturedDishes": "Loading featured dishes...",
    "restaurant.errorLoadingMenu": "Error loading menu",
    "restaurant.noFeaturedDishes": "No featured dishes available at the moment",
    "restaurant.viewFullMenu": "View Full Menu",
    "restaurant.featured": "Featured",
    "restaurant.untitledDish": "Untitled Dish",
    "restaurant.noDescriptionAvailable": "No description available",
    "restaurant.allergens": "ALLERGENS:",
    "restaurant.offerCount": "Offer {current} of {total}",
    "restaurant.auto": "Auto",
    "restaurant.manual": "Manual",
    "restaurant.previousOffer": "Previous offer",
    "restaurant.nextOffer": "Next offer",
    "restaurant.goToOffer": "Go to offer {number}",
    "restaurant.todaysSpecialAlt": "Today's Special",
    "restaurant.specialOfDay": "Special of the day",

    // Common translations
    "common.loading": "Loading...",
    "common.restaurantNotFound": "Restaurant Not Found",
    "common.restaurantDataError": "Restaurant data could not be loaded",
    "common.tryAgain": "Try Again",
  },
  de: {
    // Navigation
    "nav.home": "Startseite",
    "nav.menu": "Speisekarte",
    "nav.about": "Über uns",
    "nav.gallery": "Galerie",
    "nav.contact": "Kontakt",
    "nav.blog": "Blog",
    language: "Sprache",

    // Common
    "common.loading": "Wird geladen...",
    "common.loadingRestaurant": "Restaurant wird geladen...",
    "common.restaurantNotFound": "Restaurant nicht gefunden",
    "common.restaurantNotFoundDesc": "Das gesuchte Restaurant existiert nicht oder wurde entfernt.",

    // Hero Section
    "hero.welcome": "Willkommen bei",
    "hero.welcomeTo": "Willkommen bei INDE FUSION –",
    "hero.tagline": "Gehobenes Speiseerlebnis",
    "hero.description": "Erleben Sie feinste Küche, mit Leidenschaft zubereitet und mit Liebe serviert",
    "hero.defaultDescription": "Geschmack kennt keine Grenzen",
    "hero.viewMenu": "Speisekarte ansehen",
    "hero.orderNow": "Jetzt bestellen",
    "hero.makeReservation": "Reservierung",

    // Home Page
    "home.quickInfo": "Schnellinfo",
    "home.ourStory": "Signature-Gerichte des Küchenchefs",
    "home.ourStoryDescription":
      "Die Idee hinter INDE FUSION entstand nicht in einem Konferenzraum — sie wurde in einer Küche geboren, die vom Duft hausgemachter Mahlzeiten, dem Geräusch brutzelnder Gewürze und der Freude am Teilen von Essen mit geliebten Menschen erfüllt war. Als leidenschaftliche Feinschmecker mit Wurzeln in der indischen Küche und einer tiefen Wertschätzung für globale Aromen stellten wir uns einen Raum vor, in dem Tradition auf Experimentierfreude treffen könnte — wo die Kühnheit indischer Gewürze mit dem Komfort italienischer Pasta und der herzhaften Seele deutscher Gerichte harmonieren könnte.\n\nDieser Traum wurde zu INDE FUSION — einem kulinarischen Ziel für diejenigen, die sich nach etwas wirklich Anderem, Köstlichem und mit Liebe Gemachtem sehnen.",
    "home.missionTitle": "Unsere Philosophie",
    "home.missionDescription":
      "Bei INDE FUSION ist Essen mehr als nur Nahrung — es ist eine leidenschaftliche Reise von Geschmack, Kultur und Kreativität. Geboren aus einer tief verwurzelten Liebe zum Kochen und einer Vision, verschiedene kulinarische Traditionen zu vereinen, wurde INDE FUSION mit einem Ziel geschaffen: ein mutiges und unvergessliches Speiseerlebnis zu bieten, bei dem Authentizität auf Innovation trifft.\n\nWir bringen Ihnen eine einzigartige Mischung aus indischer, deutscher und italienischer Pasta-Küche, durchdacht verschmolzen mit aromatischen Gewürzen, frischen Zutaten und einer Hingabe zur Qualität, die Sie in jedem Bissen schmecken können.",
    "home.gallery": "Galerie",
    "home.galleryDesc": "Werfen Sie einen Blick in die Atmosphäre unseres Restaurants und unsere köstlichen Gerichte",
    "home.testimonials": "Was unsere Kunden sagen",
    "home.testimonialsDesc": "Lesen Sie, was unsere geschätzten Kunden über ihr Speiseerlebnis sagen",
    "home.readyToDine": "Bereit, bei uns zu speisen?",
    "home.readyToDineDesc":
      "Reservieren Sie jetzt Ihren Tisch und erleben Sie unsere außergewöhnliche Küche und Service",

    // Perfect for Every Occasion Section
    "home.perfectForEveryOccasion": "Perfekt für jeden Anlass",
    "home.dineIn": "Im Restaurant speisen",
    "home.dineInDesc": "Genießen Sie eine gemütliche, lebendige Atmosphäre mit aufmerksamen Service.",
    "home.takeawayDelivery": "Abholung & Lieferung",
    "home.takeawayDeliveryDesc": "Lassen Sie sich Ihre Lieblings-Fusion-Gerichte heiß und frisch liefern.",
    "home.catering": "Catering",
    "home.cateringDesc":
      "Veranstalten Sie ein Event? Lassen Sie uns ein unvergessliches Essen catern, das Ihre Gäste nicht vergessen werden.",

    // Join the Fusion Movement Section
    "home.joinFusionMovement": "Werden Sie Teil der Fusion-Bewegung",
    "home.joinFusionMovementDesc1":
      "Wenn Sie bereit sind, kühne Aromen zu erkunden, kreative Paarungen zu entdecken und ein Speisekonzept zu erleben, das es so noch nie gab, dann ist INDE FUSION der richtige Ort für Sie.",
    "home.joinFusionMovementDesc2": "Kommen Sie und schmecken Sie den Unterschied, den Leidenschaft macht.",
    "home.joinFusionMovementDesc3": "Schmecken Sie die Welt, einen Bissen nach dem anderen — nur bei INDE FUSION.",

    // About Page
    "about.title": "Über uns",
    "about.description":
      "Wir sind leidenschaftlich dabei, Ihnen das beste kulinarische Erlebnis mit authentischen Aromen und außergewöhnlichem Service zu bieten.",
    "about.subtitle":
      "Entdecken Sie die Geschichte hinter unserer Leidenschaft für außergewöhnliche Küche und unvergessliche Speiseerlebnisse",
    "about.ourStory": "Unsere Geschichte",
    "about.ourStoryP1":
      "Gegründet im Jahr 2010, begann {restaurantName} als Traum, ein Speiseziel zu schaffen, das sowohl Tradition als auch Innovation feiert. Unsere Reise begann mit einem einfachen Glauben: dass gutes Essen Menschen zusammenbringt und bleibende Erinnerungen schafft.",
    "about.ourStoryP2":
      "Was als kleines Familienrestaurant begann, ist zu einem beliebten kulinarischen Ziel geworden, bekannt für unser Engagement für Qualitätszutaten, außergewöhnlichen Service und warme Gastfreundschaft. Jedes Gericht erzählt eine Geschichte, und jede Mahlzeit wird mit Leidenschaft und Präzision zubereitet.",
    "about.ourStoryP3":
      "Heute ehren wir weiterhin unsere Wurzeln, während wir neue kulinarische Abenteuer annehmen und stets danach streben, die Erwartungen unserer Gäste zu übertreffen und Momente purer Speisefreude zu schaffen.",
    "about.ourMission": "Unsere Mission",
    "about.ourMissionP1":
      "Unsere Mission ist es, ein außergewöhnliches Speiseerlebnis zu bieten, das alle Sinne erfreut. Wir sind verpflichtet, die besten Zutaten zu verwenden, lokale Lieferanten zu unterstützen und die höchsten Standards kulinarischer Exzellenz zu wahren.",
    "about.ourMissionP2":
      "Wir glauben, dass Speisen mehr als nur Essen ist – es geht um Verbindung, Feier und das Schaffen von Erinnerungen, die ein Leben lang halten. Unser Team ist darauf bedacht, jeden Besuch besonders zu machen, egal ob Sie sich uns für ein intimes Abendessen oder eine große Feier anschließen.",
    "about.ourMissionP3":
      "Nachhaltigkeit und Gemeinschaft stehen im Mittelpunkt dessen, was wir tun. Wir beziehen lokal, wann immer möglich, und streben danach, unsere Umweltauswirkungen zu minimieren, während wir die positiven Auswirkungen auf unsere Gemeinschaft maximieren.",
    "about.ourValues": "Unsere Werte",
    "about.excellence": "Exzellenz",
    "about.excellenceDesc": "Wir streben nach Perfektion in jedem Gericht, jedem Service und jeder Interaktion.",
    "about.passion": "Leidenschaft",
    "about.passionDesc": "Unsere Liebe für Essen und Gastfreundschaft treibt alles an, was wir tun.",
    "about.community": "Gemeinschaft",
    "about.communityDesc":
      "Wir glauben daran, unsere lokale Gemeinschaft zu unterstützen und Menschen zusammenzubringen.",
    "about.tradition": "Tradition",
    "about.traditionDesc": "Wir ehren kulinarische Traditionen, während wir Innovation und Kreativität annehmen.",
    "about.meetOurTeam": "Lernen Sie unser Team kennen",
    "about.chefHans": "Chefkoch Hans Mueller",
    "about.executiveChef": "Küchenchef",
    "about.chefHansDesc":
      "Mit über 15 Jahren kulinarischer Erfahrung bringt Chefkoch Hans authentische Aromen und innovative Techniken in jedes Gericht.",
    "about.mariaSous": "Maria Schmidt",
    "about.sousChef": "Sous Chef",
    "about.mariaSousDesc":
      "Marias Leidenschaft für frische Zutaten und kreative Präsentation macht jeden Teller zu einem Kunstwerk.",
    "about.klausManager": "Klaus Weber",
    "about.restaurantManager": "Restaurantleiter",
    "about.klausManagerDesc":
      "Klaus sorgt dafür, dass jeder Gast außergewöhnlichen Service und ein unvergessliches Speiseerlebnis erhält.",
    "about.experienceOurStory": "Erleben Sie unsere Geschichte",
    "about.experienceDesc":
      "Begleiten Sie uns zu einem unvergesslichen Speiseerlebnis, bei dem jede Mahlzeit eine Geschichte erzählt und jeder Gast Teil unserer Familie wird.",
    "about.makeReservation": "Reservierung vornehmen",

    // About page features
    "about.expertChefs": "Meisterköche",
    "about.expertChefsDesc": "Unser Küchenteam bringt jahrzehntelange Erfahrung und Leidenschaft in jedes Gericht ein",
    "about.awardWinning": "Preisgekrönt",
    "about.awardWinningDesc": "Ausgezeichnet für Exzellenz in Küche, Service und Speiseerlebnis",
    "about.freshIngredients": "Erlesene Weine",
    "about.freshIngredientsDesc": "Sorgfältig kuratierte Weinauswahl, die jede Mahlzeit perfekt ergänzt",
    "about.exceptionalService": "Außergewöhnlicher Service",
    "about.exceptionalServiceDesc": "Unser engagiertes Personal sorgt dafür, dass sich jeder Gast willkommen und geschätzt fühlt",

    // Menu Page
    "menu.title": "Unsere Speisekarte",
    "menu.subtitle": "Entdecken Sie unsere gefeiertsten Kreationen, jedes Gericht ein Meisterwerk aus Geschmack und Präsentation",
    "menu.viewFullMenu": "Vollständige Speisekarte ansehen",
    "menu.allCategories": "Alle Kategorien",
    "menu.searchPlaceholder": "Speisen suchen...",
    "menu.noItemsFound": "Keine Speisen gefunden",
    "menu.price": "Preis",

    // Gallery Page
    "gallery.title": "Galerie",
    "gallery.subtitle": "Unternehmen Sie eine visuelle Reise durch unser Restaurant",
    "gallery.all": "Alle",
    "gallery.noImagesFound": "Keine Bilder für diese Kategorie gefunden",

    // Contact Page
    "contact.title": "Kontakt",
    "contact.subtitle": "Kontaktieren Sie uns für Reservierungen und Anfragen",
    "contact.address": "Adresse",
    "contact.phone": "Telefon",
    "contact.email": "E-Mail",
    "contact.hours": "Öffnungszeiten",
    "contact.getInTouch": "Kontakt aufnehmen",
    "contact.makeReservation": "Reservierung vornehmen",
    "contact.fullName": "Vollständiger Name",
    "contact.emailAddress": "E-Mail-Adresse",
    "contact.phoneNumber": "Telefonnummer",
    "contact.date": "Datum",
    "contact.time": "Uhrzeit",
    "contact.guests": "Gäste",
    "contact.specialRequests": "Besondere Wünsche",
    "contact.specialRequestsPlaceholder": "Diätetische Einschränkungen, besondere Anlässe oder andere Wünsche...",
    "contact.submitReservation": "Reservierung vornehmen",
    "contact.submitting": "Wird gesendet...",
    "contact.thankYou": "Vielen Dank!",
    "contact.reservationSuccess":
      "Ihre Reservierungsanfrage wurde erfolgreich übermittelt. Wir werden Sie in Kürze kontaktieren, um Ihre Buchung zu bestätigen.",
    "contact.whyChooseUs": "Warum uns wählen?",
    "contact.capacity": "Kapazität",
    "contact.capacityDesc": "Wir können Gruppen von 1 bis 20 Gästen mit Voranmeldung unterbringen",
    "contact.reservations": "Reservierungen",
    "contact.reservationsDesc":
      "Buchen Sie Ihren Tisch online oder rufen Sie uns direkt an. Wir empfehlen eine Buchung 24 Stunden im Voraus",
    "contact.specialEvents": "Besondere Veranstaltungen",
    "contact.specialEventsDesc": "Wir bieten Catering für besondere Anlässe, private Feiern und Firmenveranstaltungen",

    "contact.info1": "Reservierungen werden empfohlen, besonders für den Abendservice",
    "contact.info2": "Wir berücksichtigen Ernährungseinschränkungen bei rechtzeitiger Mitteilung",
    "contact.info3": "Private Speiseräume für besondere Veranstaltungen verfügbar",
    "contact.info4": "Parkservice während der Abendstunden verfügbar",

    // Features
    "features.whatMakesUsUnique": "Was uns einzigartig macht",
    "features.subtitle": "Entdecken Sie, was unser Restaurant besonders macht",
    "features.authenticityWithTwist": "Authentizität mit einem Twist",
    "features.authenticityWithTwistDesc":
      "Jedes Gericht bei INDE FUSION beginnt mit authentischen Rezepten — sei es die robuste Curry-Basis eines indischen Klassikers, die cremige Reichhaltigkeit italienischer Alfredo oder die rustikale Herzlichkeit deutscher Bratwurst-Aromen. Aber wir hören dort nicht auf. Wir verschmelzen diese traditionellen Rezepten kreativ mit exotischen Gewürzen und kulinarischen Techniken aus verschiedenen Kulturen, um Ihnen Fusion-Gerichte zu bringen, die sich sowohl vertraut als auch aufregend neu anfühlen.",
    "features.freshHighQualityIngredients": "Frische, hochwertige Zutaten",
    "features.freshHighQualityIngredientsDesc":
      "Wir glauben, dass großartiges Essen mit großartigen Zutaten beginnt. Deshalb beziehen wir nur das frischeste Gemüse, hochwertige Proteine, Premium-Gewürze und handgefertigte Pasta, um Mahlzeiten zu kreieren, die so nahrhaft wie geschmackvoll sind. Keine Abkürzungen, keine Kompromisse — nur echtes Essen, täglich frisch zubereitet.",
    "features.globallyInspiredLocallyLoved": "Global inspiriert, lokal geliebt",
    "features.globallyInspiredLocallyLovedDesc":
      "Ob Sie sich nach einem klassischen Chicken Tikka Masala mit Penne-Pasta sehnen, einer cremigen Butter Chicken Lasagne oder einer würzigen Fusion von Bratwurst mit indischen Chutneys — unser Menü ist darauf ausgelegt, zu überraschen und zu erfreuen. INDE FUSION ist der Ort, wo Ost auf West auf die köstlichste Art und Weise trifft und etwas für jeden Gaumen bietet.",
    "features.spiceLevelsThatSuitYou": "Schärfegrade, die zu Ihnen passen",
    "features.spiceLevelsThatSuitYouDesc":
      "Von mild und beruhigend bis kühn und feurig sind unsere Gerichte an Ihren bevorzugten Schärfegrad anpassbar. Ob Sie neu in der indischen Küche sind oder ein Gewürz-Aficionado — Sie haben die Kontrolle über die Schärfe.\n\nBei Indefusion glauben wir, dass großartiger Geschmack mit großartigen Zutaten beginnt. Deshalb verwenden wir nur Premium-Qualitäts-Gewürze, sorgfältig bezogen und direkt aus Indien gebracht. Handverlesen für ihr Aroma, ihre Frische und Reinheit sind unsere Gewürze das Herz jedes Gerichts, das wir kreieren — und liefern einen wahren Geschmack der Tradition mit jedem Bissen.",

    // Footer
    "footer.quickLinks": "Schnelllinks",
    "footer.businessHours": "Öffnungszeiten",
    "footer.followUs": "Folgen Sie uns",
    "footer.allRightsReserved": "Alle Rechte vorbehalten",
    "footer.poweredBy": "Powered by BitePOS",
    "footer.madeWith": "Mit ❤️ in Deutschland gemacht",
    "footer.rights": "Alle Rechte vorbehalten",
    "footer.description":
      "Bei INDE FUSION ist Essen mehr als nur Nahrung — es ist eine leidenschaftliche Reise von Geschmack, Kultur und Kreativität.",

    // Additional About page translations
    "about.backToRestaurant": "Zurück zum Restaurant",
    "about.ourStoryTitle": "Unsere Geschichte der",
    "about.culinaryExcellence": "Kulinarischen Exzellenz",
    "about.storyParagraph1": "Bei {restaurantName} glauben wir, dass Essen mehr als nur eine Mahlzeit ist – es ist ein Erlebnis, das alle Ihre Sinne anspricht. Unsere leidenschaftlichen Köche bereiten jedes Gericht mit Präzision zu und verwenden nur die besten, lokal bezogenen Zutaten.",
    "about.storyParagraph2": "Von unserem eleganten Ambiente bis hin zu unserem außergewöhnlichen Service wird jedes Detail sorgfältig kuratiert, um unvergessliche Momente für unsere Gäste zu schaffen. Begleiten Sie uns auf eine kulinarische Reise, die Tradition feiert und gleichzeitig Innovation umarmt.",
    "about.storyParagraph3": "Unser Engagement für Exzellenz hat uns Anerkennung von Restaurantkritikern und treuen Gästen eingebracht. Wir erweitern weiterhin die Grenzen der gehobenen Küche und bleiben dabei unseren Grundwerten von Qualität, Kreativität und Gastfreundschaft treu.",
    "about.whatMakesUsTitle": "Was macht uns",
    "about.special": "Besonders",
    "about.featuresSubtitle": "Entdecken Sie die Elemente, die uns auszeichnen und jeden Besuch zu einem unvergesslichen Erlebnis machen",
    "about.expertChefs": "Meisterköche",
    "about.expertChefsDesc": "Unser Küchenteam bringt jahrzehntelange Erfahrung und Leidenschaft in jedes Gericht ein",
    "about.awardWinning": "Preisgekrönt",
    "about.awardWinningDesc": "Ausgezeichnet für Exzellenz in Küche, Service und Speiseerlebnis",
    "about.freshIngredients": "Erlesene Weine",
    "about.freshIngredientsDesc": "Sorgfältig kuratierte Weinauswahl, die jede Mahlzeit perfekt ergänzt",
    "about.exceptionalService": "Außergewöhnlicher Service",
    "about.exceptionalServiceDesc": "Unser engagiertes Personal sorgt dafür, dass sich jeder Gast willkommen und geschätzt fühlt",
    "about.visitTitle": "Besuchen Sie",
    "about.ourLocation": "Unseren Standort",
    "about.weekdayHours": "Montag - Freitag: 11:00 - 15:00, 18:00 - 23:00",
    "about.weekendHours": "Samstag - Sonntag: 11:00 - 23:00",
    "about.getInTouchTitle": "Kontakt",
    "about.touch": "aufnehmen",
    "about.cuisineType": "Küchenart",
    "about.fineDining": "Gehobene Küche",
    "about.experienceTitle": "Erleben Sie",
    "about.excellence": "Exzellenz",
    "about.ctaDescription": "Bereit für eine kulinarische Reise? Reservieren Sie noch heute und entdecken Sie, was uns besonders macht.",

    // Additional Contact page translations
    "contact.getInTitle": "Kontakt",
    "contact.touch": "aufnehmen",
    "contact.heroDescription": "Reservieren Sie Ihren Tisch oder kontaktieren Sie uns für Anfragen. Wir sind hier, um Ihr Speiseerlebnis außergewöhnlich zu machen.",
    "contact.contactInformation": "Kontaktinformationen",
    "contact.closed": "Geschlossen",
    "contact.lunch": "Mittagessen",
    "contact.dinner": "Abendessen",
    "contact.daily": "Täglich geöffnet",
    "contact.callForHours": "Bitte rufen Sie für aktuelle Öffnungszeiten an",
    "contact.note": "Hinweis",
    "contact.hoursNote": "Öffnungszeiten können an Feiertagen variieren. Bitte rufen Sie im Voraus für große Gruppen oder besondere Veranstaltungen an.",
    "contact.importantInformation": "Wichtige Informationen",
    "contact.reservationsRecommended": "Reservierungen werden empfohlen, besonders für den Abendservice",
    "contact.dietaryRestrictions": "Wir berücksichtigen Ernährungseinschränkungen bei rechtzeitiger Mitteilung",
    "contact.privateDining": "Private Speiseräume für besondere Veranstaltungen verfügbar",
    "contact.valetParking": "Parkservice während der Abendstunden verfügbar",
    "contact.formDescription": "Füllen Sie das untenstehende Formular aus und wir melden uns innerhalb von 24 Stunden zur Bestätigung Ihrer Reservierung.",
    "contact.fullNamePlaceholder": "Ihr vollständiger Name",
    "contact.emailPlaceholder": "ihre@email.de",
    "contact.phonePlaceholder": "+49 123 456 7890",
    "contact.requiredFields": "* Pflichtfelder. Wir bestätigen Ihre Reservierung innerhalb von 24 Stunden.",
    "contact.ctaTitle": "Bereit für ein unvergessliches Erlebnis?",
    "contact.ctaDescription": "Begleiten Sie uns zu einem unvergesslichen Speiseerlebnis, bei dem jede Mahlzeit eine Geschichte erzählt und jeder Gast sich wie ein Teil unserer Familie fühlt.",
    "contact.callNow": "Jetzt anrufen",

    // Days of the week
    "days.monday": "Montag",
    "days.tuesday": "Dienstag",
    "days.wednesday": "Mittwoch",
    "days.thursday": "Donnerstag",
    "days.friday": "Freitag",
    "days.saturday": "Samstag",
    "days.sunday": "Sonntag",

    // Restaurant Page
    "restaurant.specialOffers": "🎉 Sonderangebote 🎉",
    "restaurant.todaysSpecial": "🌟 Tagesangebot 🌟",
    "restaurant.special": "Sonder",
    "restaurant.todays": "Tages",
    "restaurant.offers": "Angebote",
    "restaurant.new": "NEU!",
    "restaurant.offersCount": "ANGEBOTE!",
    "restaurant.chefSignature": "Signature-Gerichte",
    "restaurant.dishes": "des Küchenchefs",
    "restaurant.chefSignatureDesc": "Entdecken Sie unsere gefeiertsten Gerichte, mit Leidenschaft und den besten Zutaten zubereitet",
    "restaurant.loadingFeaturedDishes": "Signature-Gerichte werden geladen...",
    "restaurant.errorLoadingMenu": "Fehler beim Laden der Speisekarte",
    "restaurant.noFeaturedDishes": "Momentan sind keine Signature-Gerichte verfügbar",
    "restaurant.viewFullMenu": "Vollständige Speisekarte ansehen",
    "restaurant.featured": "Empfohlen",
    "restaurant.untitledDish": "Gericht ohne Titel",
    "restaurant.noDescriptionAvailable": "Keine Beschreibung verfügbar",
    "restaurant.allergens": "ALLERGENE:",
    "restaurant.offerCount": "Angebot {current} von {total}",
    "restaurant.auto": "Auto",
    "restaurant.manual": "Manuell",
    "restaurant.previousOffer": "Vorheriges Angebot",
    "restaurant.nextOffer": "Nächstes Angebot",
    "restaurant.goToOffer": "Zu Angebot {number} gehen",
    "restaurant.todaysSpecialAlt": "Tagesangebot",
    "restaurant.specialOfDay": "Angebot des Tages",
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [isInitialized, setIsInitialized] = useState(false)

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("restaurant-language") as Language
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "de")) {
      setLanguageState(savedLanguage)
    }
    setIsInitialized(true)
  }, [])

  // Save language to localStorage when it changes
  const handleSetLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("restaurant-language", lang)
  }

  const t = (key: string): string => {
    return translations[language][key as keyof (typeof translations)[typeof language]] || key
  }

  // Don't render until we've checked localStorage
  if (!isInitialized) {
    return null
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
