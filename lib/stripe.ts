import Stripe from "stripe"

// Initialize Stripe with proper error handling
let stripe: Stripe | null = null

try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-06-20",
    })
  }
} catch (error) {
  console.warn("Stripe initialization failed:", error)
  stripe = null
}

export { stripe }

// Helper function to check if Stripe is available
export const isStripeConfigured = (): boolean => {
  return stripe !== null && !!process.env.STRIPE_SECRET_KEY
}

export const STRIPE_CONFIG = {
  currency: "eur",
  success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/subscription/cancel`,
  webhook_endpoint_secret: process.env.STRIPE_WEBHOOK_SECRET,
}

// Stripe Product and Price IDs - Update these with your actual Stripe IDs
export const STRIPE_PLANS = {
  standard: {
    monthly: process.env.STRIPE_STANDARD_MONTHLY_PRICE_ID || "price_1234567890",
    yearly: process.env.STRIPE_STANDARD_YEARLY_PRICE_ID || "price_0987654321",
  },
  premium: {
    monthly: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || "price_1111111111",
    yearly: process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID || "price_2222222222",
  },
}

export async function createStripeCustomer(email: string, name: string, restaurantId: string) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured")
  }

  try {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: {
        restaurant_id: restaurantId,
      },
    })
    return customer
  } catch (error) {
    console.error("Error creating Stripe customer:", error)
    throw error
  }
}

export async function createCheckoutSession({
  customerId,
  priceId,
  restaurantId,
  planName,
  billingCycle,
}: {
  customerId: string
  priceId: string
  restaurantId: string
  planName: string
  billingCycle: "monthly" | "yearly"
}) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured")
  }

  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: STRIPE_CONFIG.success_url,
      cancel_url: STRIPE_CONFIG.cancel_url,
      metadata: {
        restaurant_id: restaurantId,
        plan_name: planName,
        billing_cycle: billingCycle,
      },
      subscription_data: {
        metadata: {
          restaurant_id: restaurantId,
          plan_name: planName,
          billing_cycle: billingCycle,
        },
      },
    })
    return session
  } catch (error) {
    console.error("Error creating checkout session:", error)
    throw error
  }
}

export async function retrieveCheckoutSession(sessionId: string) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured")
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription", "customer"],
    })
    return session
  } catch (error) {
    console.error("Error retrieving checkout session:", error)
    throw error
  }
}

export async function cancelSubscription(subscriptionId: string) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured")
  }

  try {
    const subscription = await stripe.subscriptions.cancel(subscriptionId)
    return subscription
  } catch (error) {
    console.error("Error canceling subscription:", error)
    throw error
  }
}
