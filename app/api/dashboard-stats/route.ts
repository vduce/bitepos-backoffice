import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get("restaurant_id")

    if (!restaurantId) {
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant ID is required",
        },
        { status: 400 },
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Supabase configuration missing",
        },
        { status: 500 },
      )
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    // Get current date and last week date
    const now = new Date()
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

    // Get current week stats with optimized query
    const { data: currentWeekOrders, error: currentWeekError } = await supabase
      .from("orders")
      .select("total_amount, customer_name, customer_email, customer_phone")
      .eq("restaurant_id", restaurantId)
      .gte("created_at", lastWeek.toISOString())
      .limit(1000)

    if (currentWeekError) {
      console.error("Current week orders error:", currentWeekError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch current week orders",
        },
        { status: 500 },
      )
    }

    // Get previous week stats with optimized query
    const { data: previousWeekOrders, error: previousWeekError } = await supabase
      .from("orders")
      .select("total_amount, customer_name, customer_email, customer_phone")
      .eq("restaurant_id", restaurantId)
      .gte("created_at", twoWeeksAgo.toISOString())
      .lt("created_at", lastWeek.toISOString())
      .limit(1000)

    if (previousWeekError) {
      console.error("Previous week orders error:", previousWeekError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch previous week orders",
        },
        { status: 500 },
      )
    }

    // Calculate current week stats with null checks
    const currentOrders = currentWeekOrders || []
    const previousOrders = previousWeekOrders || []

    const totalOrders = currentOrders.length
    const totalRevenue = currentOrders.reduce((sum, order) => {
      const amount = order.total_amount ? Number.parseFloat(order.total_amount.toString()) : 0
      return sum + (isNaN(amount) ? 0 : amount)
    }, 0)

    // Calculate unique customers (by email, phone, or name)
    const uniqueCustomers = new Set()
    currentOrders.forEach((order) => {
      if (order.customer_email) {
        uniqueCustomers.add(order.customer_email)
      } else if (order.customer_phone) {
        uniqueCustomers.add(order.customer_phone)
      } else if (order.customer_name) {
        uniqueCustomers.add(order.customer_name)
      }
    })
    const activeCustomers = uniqueCustomers.size

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Calculate previous week stats for comparison with null checks
    const previousTotalOrders = previousOrders.length
    const previousTotalRevenue = previousOrders.reduce((sum, order) => {
      const amount = order.total_amount ? Number.parseFloat(order.total_amount.toString()) : 0
      return sum + (isNaN(amount) ? 0 : amount)
    }, 0)

    const previousUniqueCustomers = new Set()
    previousOrders.forEach((order) => {
      if (order.customer_email) {
        previousUniqueCustomers.add(order.customer_email)
      } else if (order.customer_phone) {
        previousUniqueCustomers.add(order.customer_phone)
      } else if (order.customer_name) {
        previousUniqueCustomers.add(order.customer_name)
      }
    })
    const previousActiveCustomers = previousUniqueCustomers.size

    const previousAvgOrderValue = previousTotalOrders > 0 ? previousTotalRevenue / previousTotalOrders : 0

    // Calculate percentage changes with null checks
    const ordersChange = previousTotalOrders > 0 ? ((totalOrders - previousTotalOrders) / previousTotalOrders) * 100 : 0
    const revenueChange =
      previousTotalRevenue > 0 ? ((totalRevenue - previousTotalRevenue) / previousTotalRevenue) * 100 : 0
    const customersChange =
      previousActiveCustomers > 0 ? ((activeCustomers - previousActiveCustomers) / previousActiveCustomers) * 100 : 0
    const avgOrderChange =
      previousAvgOrderValue > 0 ? ((avgOrderValue - previousAvgOrderValue) / previousAvgOrderValue) * 100 : 0

    return NextResponse.json({
      success: true,
      stats: {
        totalOrders: totalOrders || 0,
        totalRevenue: totalRevenue || 0,
        activeCustomers: activeCustomers || 0,
        avgOrderValue: avgOrderValue || 0,
        ordersChange: Math.round(ordersChange) || 0,
        revenueChange: Math.round(revenueChange) || 0,
        customersChange: Math.round(customersChange) || 0,
        avgOrderChange: Math.round(avgOrderChange) || 0,
      },
    })
  } catch (error: any) {
    console.error("Dashboard stats API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
