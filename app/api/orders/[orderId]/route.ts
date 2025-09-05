import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID is required",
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

    const { data: order, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          menu_items (name, description, price, prep_time_minutes)
        ),
        users!orders_staff_id_fkey (first_name, last_name)
      `)
      .eq("id", orderId)
      .single()

    if (error) {
      console.error("Error fetching order:", error)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch order",
          details: error.message,
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      order: order,
    })
  } catch (error: any) {
    console.error("Order fetch API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { action, cart_items } = body

    console.log("Order update request:", { orderId, action, cart_items })

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID is required",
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

    if (action === "add_items" && cart_items && cart_items.length > 0) {
      console.log("Adding items to existing order:", orderId)

      // Get current order details
      const { data: currentOrder, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single()

      if (orderError || !currentOrder) {
        console.error("Error fetching current order:", orderError)
        return NextResponse.json(
          {
            success: false,
            error: "Order not found",
          },
          { status: 404 },
        )
      }

      // Calculate new total
      let additionalAmount = 0
      const orderItemsToInsert = []

      for (const item of cart_items) {
        const itemTotal = item.price * item.quantity
        additionalAmount += itemTotal

        orderItemsToInsert.push({
          order_id: orderId,
          menu_item_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: itemTotal,
          special_instructions: item.notes || null, // Make sure to include special instructions
        })
      }

      console.log("Items to insert:", orderItemsToInsert)

      // Insert new order items
      const { error: insertError } = await supabase.from("order_items").insert(orderItemsToInsert)

      if (insertError) {
        console.error("Error inserting order items:", insertError)
        return NextResponse.json(
          {
            success: false,
            error: "Failed to add items to order",
            details: insertError.message,
          },
          { status: 500 },
        )
      }

      // Update order total and reset status to active so chef can see new items
      const newTotal = currentOrder.total_amount + additionalAmount
      const { error: updateError } = await supabase
        .from("orders")
        .update({
          total_amount: newTotal,
          order_status: "active", // Reset to active so chef sees it as new order with additional items
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      if (updateError) {
        console.error("Error updating order total:", updateError)
        return NextResponse.json(
          {
            success: false,
            error: "Failed to update order total",
            details: updateError.message,
          },
          { status: 500 },
        )
      }

      console.log(`Successfully added ${cart_items.length} items to order ${orderId}`)

      return NextResponse.json({
        success: true,
        message: "Items added to order successfully",
        order: {
          id: orderId,
          total_amount: newTotal,
          order_status: "active",
        },
      })
    }

    if (action === "complete") {
      // Complete the order
      const { error: updateError } = await supabase
        .from("orders")
        .update({
          order_status: "completed",
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      if (updateError) {
        console.error("Error completing order:", updateError)
        return NextResponse.json(
          {
            success: false,
            error: "Failed to complete order",
            details: updateError.message,
          },
          { status: 500 },
        )
      }

      return NextResponse.json({
        success: true,
        message: "Order completed successfully",
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: "Invalid action",
      },
      { status: 400 },
    )
  } catch (error: any) {
    console.error("Order update API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
