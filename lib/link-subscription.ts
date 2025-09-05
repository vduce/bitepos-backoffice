import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function linkSubscriptionToRestaurant(restaurantId: string, userEmail: string) {
  console.log(`🔗 Linking subscription for restaurant ${restaurantId} with email ${userEmail}`)

  try {
    // Find orphaned subscription by customer email
    const { data: customer, error: customerError } = await supabase
      .from("stripe_customers")
      .select("id, restaurant_id")
      .eq("email", userEmail)
      .eq("restaurant_id", null)
      .single()

    if (customerError || !customer) {
      console.log("ℹ️ No orphaned customer found for this email")
      return { success: false, message: "No subscription found" }
    }

    console.log(`👤 Found orphaned customer: ${customer.id}`)

    // Update customer with restaurant_id
    const { error: updateCustomerError } = await supabase
      .from("stripe_customers")
      .update({ restaurant_id: restaurantId })
      .eq("id", customer.id)

    if (updateCustomerError) {
      console.error("❌ Error updating customer:", updateCustomerError)
      throw updateCustomerError
    }

    // Find and update orphaned subscription
    const { data: subscription, error: subscriptionError } = await supabase
      .from("stripe_subscriptions")
      .select("*")
      .eq("stripe_customer_id", customer.id)
      .eq("restaurant_id", null)
      .single()

    if (subscriptionError || !subscription) {
      console.log("ℹ️ No orphaned subscription found for this customer")
      return { success: true, message: "Customer linked but no subscription found" }
    }

    console.log(`📋 Found orphaned subscription: ${subscription.id}`)

    // Update subscription with restaurant_id
    const { error: updateSubscriptionError } = await supabase
      .from("stripe_subscriptions")
      .update({ restaurant_id: restaurantId })
      .eq("id", subscription.id)

    if (updateSubscriptionError) {
      console.error("❌ Error updating subscription:", updateSubscriptionError)
      throw updateSubscriptionError
    }

    // Update subscription history
    const { error: updateHistoryError } = await supabase
      .from("subscription_history")
      .update({ restaurant_id: restaurantId })
      .eq("stripe_customer_id", customer.id)
      .eq("restaurant_id", null)

    if (updateHistoryError) {
      console.error("❌ Error updating subscription history:", updateHistoryError)
      // Don't throw - this is not critical
    }

    // Determine plan info from price_id
    const PRICE_TO_PLAN_MAPPING: Record<string, { plan: string; cycle: string }> = {
      [process.env.STRIPE_STANDARD_MONTHLY_PRICE_ID!]: { plan: "standard", cycle: "monthly" },
      [process.env.STRIPE_STANDARD_YEARLY_PRICE_ID!]: { plan: "standard", cycle: "yearly" },
      [process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID!]: { plan: "premium", cycle: "monthly" },
      [process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID!]: { plan: "premium", cycle: "yearly" },
    }

    const planInfo = PRICE_TO_PLAN_MAPPING[subscription.price_id]

    if (planInfo) {
      // Update restaurant with subscription details
      const { error: updateRestaurantError } = await supabase
        .from("restaurants")
        .update({
          subscription_plan: planInfo.plan,
          subscription_status: subscription.status === "active" ? "active" : "inactive",
          subscription_expires_at: subscription.current_period_end,
          billing_cycle: planInfo.cycle,
          stripe_customer_id: customer.id,
          stripe_subscription_id: subscription.id,
        })
        .eq("id", restaurantId)

      if (updateRestaurantError) {
        console.error("❌ Error updating restaurant:", updateRestaurantError)
        throw updateRestaurantError
      }

      console.log(`✅ Successfully linked ${planInfo.plan} subscription to restaurant`)

      return {
        success: true,
        message: `Successfully linked ${planInfo.plan} subscription`,
        subscription: {
          plan: planInfo.plan,
          cycle: planInfo.cycle,
          status: subscription.status,
          expires_at: subscription.current_period_end,
        },
      }
    } else {
      console.log("✅ Subscription linked but plan info not found")
      return {
        success: true,
        message: "Subscription linked but plan details unknown",
      }
    }
  } catch (error) {
    console.error("❌ Error linking subscription:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
