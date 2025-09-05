import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

    if (!stripeSecretKey) {
      return NextResponse.json({ error: "Payment system not configured" }, { status: 503 })
    }

    if (!webhookSecret) {
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 })
    }

    // Dynamic import to prevent build-time errors
    const { default: Stripe } = await import("stripe")
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2024-06-20",
    })

    const body = await request.text()
    const signature = request.headers.get("stripe-signature")

    if (!signature) {
      return NextResponse.json({ error: "Missing stripe signature" }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error("Webhook signature verification failed:", err)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session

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
          }
        }
        break

      case "customer.subscription.updated":
        const updatedSubscription = event.data.object as Stripe.Subscription

        const { error: updateError } = await supabase
          .from("users")
          .update({
            subscription_status: updatedSubscription.status,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", updatedSubscription.id)

        if (updateError) {
          console.error("Error updating subscription status:", updateError)
        }
        break

      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object as Stripe.Subscription

        const { error: deleteError } = await supabase
          .from("users")
          .update({
            subscription_status: "canceled",
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", deletedSubscription.id)

        if (deleteError) {
          console.error("Error updating canceled subscription:", deleteError)
        }
        break

      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}
