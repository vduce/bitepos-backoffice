import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    if (!stripeSecretKey) {
      return NextResponse.json({ error: "Payment system not configured" }, { status: 503 })
    }

    // Dynamic import to prevent build-time errors
    const { default: Stripe } = await import("stripe")
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2024-06-20",
    })

    const { sessionId } = await request.json()

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 })
    }

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 })
    }

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Update user's subscription status
    if (session.customer && session.subscription) {
      const { error } = await supabase
        .from("users")
        .update({
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
          subscription_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("email", session.customer_details?.email)

      if (error) {
        console.error("Error updating user subscription:", error)
        return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 })
      }
    }

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        status: session.status,
        customer_email: session.customer_details?.email,
        subscription_id: session.subscription,
      },
    })
  } catch (error) {
    console.error("Error verifying checkout session:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
