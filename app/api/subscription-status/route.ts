import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's restaurant
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("restaurant_id")
      .eq("id", user.id)
      .single()

    if (userError || !userData?.restaurant_id) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    // Get restaurant subscription details
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("subscription_plan, subscription_status, billing_cycle, subscription_expires_at, stripe_subscription_id")
      .eq("id", userData.restaurant_id)
      .single()

    if (restaurantError) {
      console.error("Error getting restaurant:", restaurantError)
      return NextResponse.json({ error: "Failed to get subscription status" }, { status: 500 })
    }

    // Get Stripe subscription details if available
    let stripeSubscription = null
    if (restaurant.stripe_subscription_id) {
      const { data: stripeSub } = await supabase
        .from("stripe_subscriptions")
        .select("*")
        .eq("stripe_subscription_id", restaurant.stripe_subscription_id)
        .single()

      stripeSubscription = stripeSub
    }

    // Get recent invoices
    const { data: invoices } = await supabase
      .from("stripe_invoices")
      .select("*")
      .eq("restaurant_id", userData.restaurant_id)
      .order("created_at", { ascending: false })
      .limit(5)

    return NextResponse.json({
      success: true,
      subscription: {
        planName: restaurant.subscription_plan || "free",
        status: restaurant.subscription_status || "active",
        expiresAt: restaurant.subscription_expires_at,
        billingCycle: restaurant.billing_cycle || "monthly",
        stripeSubscriptionId: restaurant.stripe_subscription_id,
        isActive: restaurant.subscription_status === "active" || restaurant.subscription_plan === "free",
        stripeSubscription: stripeSubscription,
      },
      invoices: invoices || [],
    })
  } catch (error) {
    console.error("Error getting subscription status:", error)
    return NextResponse.json({ error: "Failed to get subscription status" }, { status: 500 })
  }
}
