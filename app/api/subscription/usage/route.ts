import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"
import { subscriptionService } from "@/lib/subscription-middleware"

export async function GET() {
  try {
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Get user's restaurant
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, subscription_plan")
      .eq("owner_id", user.id)
      .single()

    if (restaurantError || !restaurant) {
      return NextResponse.json({ success: false, error: "Restaurant not found" }, { status: 404 })
    }

    // Get current usage
    const usage = await subscriptionService.getCurrentUsage(restaurant.id)

    // Get subscription status to get limits
    const subscription = await subscriptionService.getRestaurantSubscription(restaurant.id)

    if (!subscription) {
      return NextResponse.json({ success: false, error: "Subscription not found" }, { status: 404 })
    }

    // Calculate usage percentages
    const usagePercentages = {
      menu_items:
        subscription.limits.max_menu_items === -1
          ? 0
          : Math.round((usage.menu_items / subscription.limits.max_menu_items) * 100),
      staff_accounts:
        subscription.limits.max_staff_accounts === -1
          ? 0
          : Math.round((usage.staff_accounts / subscription.limits.max_staff_accounts) * 100),
      tables:
        subscription.limits.max_tables === -1 ? 0 : Math.round((usage.tables / subscription.limits.max_tables) * 100),
      orders_this_month:
        subscription.limits.max_orders_per_month === -1
          ? 0
          : Math.round((usage.orders_this_month / subscription.limits.max_orders_per_month) * 100),
    }

    return NextResponse.json({
      success: true,
      usage,
      usagePercentages,
      limits: subscription.limits,
    })
  } catch (error) {
    console.error("Error fetching usage data:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
