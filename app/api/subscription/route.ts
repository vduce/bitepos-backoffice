import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )

    // Get the current session
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's restaurant
    const { data: userData } = await supabase.from("users").select("restaurant_id").eq("id", session.user.id).single()

    if (!userData?.restaurant_id) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    // Get restaurant with subscription data
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", userData.restaurant_id)
      .single()

    if (restaurantError || !restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
    }

    // Get current subscription from stripe_subscriptions table
    const { data: stripeSubscription } = await supabase
      .from("stripe_subscriptions")
      .select("*")
      .eq("restaurant_id", userData.restaurant_id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    // Get subscription history
    const { data: history, error: historyError } = await supabase
      .from("subscription_history")
      .select("*")
      .eq("restaurant_id", userData.restaurant_id)
      .order("created_at", { ascending: false })
      .limit(10)

    // Get invoices
    const { data: invoices } = await supabase
      .from("stripe_invoices")
      .select("*")
      .eq("restaurant_id", userData.restaurant_id)
      .order("created_at", { ascending: false })
      .limit(10)

    // Define available plans
    const availablePlans = [
      {
        id: "free",
        name: "free",
        display_name: "Free",
        description: "Basic plan for small restaurants",
        price_monthly: 0,
        price_yearly: 0,
        features: {
          menu_items: 50,
          staff_members: 3,
          tables: 10,
          orders_per_month: 100,
        },
        is_popular: false,
        display_order: 1,
      },
      {
        id: "standard",
        name: "standard",
        display_name: "Standard",
        description: "Perfect for growing restaurants",
        price_monthly: 29,
        price_yearly: 290,
        features: {
          menu_items: 200,
          staff_members: 10,
          tables: 50,
          orders_per_month: 1000,
          analytics: true,
        },
        is_popular: true,
        display_order: 2,
      },
      {
        id: "premium",
        name: "premium",
        display_name: "Premium",
        description: "For large restaurants and chains",
        price_monthly: 59,
        price_yearly: 590,
        features: {
          menu_items: "unlimited",
          staff_members: "unlimited",
          tables: "unlimited",
          orders_per_month: "unlimited",
          analytics: true,
          priority_support: true,
          custom_branding: true,
        },
        is_popular: false,
        display_order: 3,
      },
    ]

    // Find current plan details
    const currentPlanDetails =
      availablePlans.find((plan) => plan.name.toLowerCase() === restaurant.subscription_plan?.toLowerCase()) ||
      availablePlans[0]

    const currentSubscription = {
      plan: restaurant.subscription_plan || "free",
      status: restaurant.subscription_status || "active",
      expiresAt: restaurant.subscription_expires_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      billingCycle: restaurant.billing_cycle || "monthly",
      planDetails: currentPlanDetails,
      stripeSubscriptionId: restaurant.stripe_subscription_id,
      stripeCustomerId: restaurant.stripe_customer_id,
      amount: stripeSubscription?.amount || currentPlanDetails.price_monthly,
      currency: stripeSubscription?.currency || "EUR",
    }

    return NextResponse.json({
      success: true,
      currentSubscription,
      availablePlans,
      subscriptionHistory: history || [],
      invoices: invoices || [],
    })
  } catch (error) {
    console.error("Subscription API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
