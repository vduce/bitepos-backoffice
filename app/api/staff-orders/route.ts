import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const restaurant_id = searchParams.get("restaurant_id")
    const staff_id = searchParams.get("staff_id")

    if (!restaurant_id) {
      return NextResponse.json({ success: false, error: "Restaurant ID is required" }, { status: 400 })
    }

    if (!staff_id) {
      return NextResponse.json({ success: false, error: "Staff ID is required" }, { status: 400 })
    }

    // Get orders for the restaurant that are not completed or cancelled
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(`
        id,
        restaurant_id,
        staff_id,
        table_number,
        customer_name,
        customer_phone,
        customer_email,
        order_status,
        total_amount,
        payment_status,
        created_at,
        order_items!inner (
          id,
          quantity,
          unit_price,
          total_price,
          special_instructions,
          menu_items!inner (
            name,
            description
          )
        )
      `)
      .eq("restaurant_id", restaurant_id)
      .not("order_status", "in", "(completed,cancelled)")
      .order("created_at", { ascending: false })

    if (ordersError) {
      return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      orders: orders || [],
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
