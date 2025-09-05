import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(request: NextRequest) {
  try {
    console.log("=== Chef Orders API Called ===")

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing Supabase configuration")
      return NextResponse.json(
        {
          success: false,
          error: "Supabase configuration missing",
        },
        { status: 500 },
      )
    }

    // Use anon key instead of service role key
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    // Get restaurant_id from query params
    const { searchParams } = new URL(request.url)
    let restaurantId = searchParams.get("restaurant_id")

    console.log("Restaurant ID from params:", restaurantId)

    // If no restaurant_id in params, try to get from database
    if (!restaurantId) {
      console.log("No restaurant_id provided, fetching from database...")

      const { data: restaurants, error: restaurantError } = await supabase.from("restaurants").select("id").limit(1)

      if (restaurantError) {
        console.error("Error fetching restaurants:", restaurantError)
        return NextResponse.json(
          {
            success: false,
            error: "Failed to get restaurant information",
            details: restaurantError.message,
          },
          { status: 500 },
        )
      }

      if (restaurants && restaurants.length > 0) {
        restaurantId = restaurants[0].id
        console.log("Using restaurant_id from database:", restaurantId)
      } else {
        console.error("No restaurants found in database")
        return NextResponse.json(
          {
            success: false,
            error: "No restaurants found",
          },
          { status: 404 },
        )
      }
    }

    console.log("Fetching orders for restaurant:", restaurantId)

    // Fetch orders with related data
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(`
        id,
        restaurant_id,
        staff_id,
        table_number,
        customer_name,
        customer_phone,
        order_status,
        total_amount,
        created_at,
        updated_at,
        chef_id,
        started_preparing_at,
        ready_at,
        completed_at,
        order_items (
          id,
          quantity,
          unit_price,
          total_price,
          special_instructions,
          menu_items (
            name,
            description,
            prep_time_minutes
          )
        ),
        users!orders_staff_id_fkey (
          first_name,
          last_name
        )
      `)
      .eq("restaurant_id", restaurantId)
      .in("order_status", ["active", "preparing", "ready", "completed"])
      .order("created_at", { ascending: false })

    if (ordersError) {
      console.error("Error fetching orders:", ordersError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch orders",
          details: ordersError.message,
        },
        { status: 500 },
      )
    }

    console.log(`Found ${orders?.length || 0} orders for restaurant ${restaurantId}`)

    // Log special instructions for debugging
    orders?.forEach((order) => {
      order.order_items?.forEach((item) => {
        if (item.special_instructions) {
          console.log(
            `Order ${order.id} - Item ${item.menu_items?.name} has special instructions:`,
            item.special_instructions,
          )
        }
      })
    })

    return NextResponse.json({
      success: true,
      orders: orders || [],
      restaurant_id: restaurantId,
    })
  } catch (error: any) {
    console.error("Chef orders API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
