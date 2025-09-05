import { createClient } from "@/lib/supabase"

export interface SubscriptionLimits {
  max_menu_items: number
  max_orders_per_month: number
  max_staff_accounts: number
  max_tables: number
  storage_mb: number
}

export interface SubscriptionStatus {
  plan_name: string
  status: string
  expires_at: string
  is_expired: boolean
  features: Record<string, boolean>
  limits: SubscriptionLimits
}

export class SubscriptionService {
  private supabase = createClient()

  async getRestaurantSubscription(restaurantId: string): Promise<SubscriptionStatus | null> {
    try {
      const { data, error } = await this.supabase.rpc("get_subscription_status", {
        restaurant_id_param: restaurantId,
      })

      if (error) {
        console.error("Error getting subscription status:", error)
        return null
      }

      return data?.[0] || null
    } catch (error) {
      console.error("Error in getRestaurantSubscription:", error)
      return null
    }
  }

  async checkLimit(restaurantId: string, limitType: keyof SubscriptionLimits, currentCount = 1): Promise<boolean> {
    try {
      const { data, error } = await this.supabase.rpc("check_subscription_limit", {
        restaurant_id_param: restaurantId,
        limit_type: limitType,
        current_count: currentCount,
      })

      if (error) {
        console.error("Error checking subscription limit:", error)
        return false
      }

      return data === true
    } catch (error) {
      console.error("Error in checkLimit:", error)
      return false
    }
  }

  async hasFeature(restaurantId: string, featureName: string): Promise<boolean> {
    const subscription = await this.getRestaurantSubscription(restaurantId)
    if (!subscription) return false

    return subscription.features[featureName] === true
  }

  async isSubscriptionActive(restaurantId: string): Promise<boolean> {
    const subscription = await this.getRestaurantSubscription(restaurantId)
    if (!subscription) return false

    return subscription.status === "active" && !subscription.is_expired
  }

  async getCurrentUsage(restaurantId: string) {
    try {
      // Get current menu items count
      const { count: menuItemsCount } = await this.supabase
        .from("menu_items")
        .select("*", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)

      // Get current staff count
      const { count: staffCount } = await this.supabase
        .from("staff")
        .select("*", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)

      // Get current tables count
      const { count: tablesCount } = await this.supabase
        .from("tables")
        .select("*", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)

      // Get current month orders count
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { count: ordersThisMonth } = await this.supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)
        .gte("created_at", startOfMonth.toISOString())

      return {
        menu_items: menuItemsCount || 0,
        staff_accounts: staffCount || 0,
        tables: tablesCount || 0,
        orders_this_month: ordersThisMonth || 0,
      }
    } catch (error) {
      console.error("Error getting current usage:", error)
      return {
        menu_items: 0,
        staff_accounts: 0,
        tables: 0,
        orders_this_month: 0,
      }
    }
  }
}

export const subscriptionService = new SubscriptionService()
