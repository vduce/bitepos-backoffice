import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function PUT(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { action, cart_items, staff_id, restaurant_id } = body

    if (!orderId) {
      return NextResponse.json({ success: false, error: "Order ID is required" }, { status: 400 })
    }

    if (!action) {
      return NextResponse.json({ success: false, error: "Action is required" }, { status: 400 })
    }

    if (!staff_id || !restaurant_id) {
      return NextResponse.json({ success: false, error: "Staff ID and Restaurant ID are required" }, { status: 400 })
    }

    // Verify order exists and belongs to the restaurant
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, restaurant_id, order_status, total_amount")
      .eq("id", orderId)
      .eq("restaurant_id", restaurant_id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 })
    }

    if (action === "add_items") {
      if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
        return NextResponse.json({ success: false, error: "Cart items are required" }, { status: 400 })
      }

      // Calculate additional amount
      let additionalAmount = 0
      const orderItemsToInsert = []

      for (const item of cart_items) {
        const itemPrice = Number.parseFloat(item.price) || 0
        const itemQuantity = Number.parseInt(item.quantity) || 0
        const itemTotal = itemPrice * itemQuantity
        additionalAmount += itemTotal

        orderItemsToInsert.push({
          id: crypto.randomUUID(),
          order_id: orderId,
          menu_item_id: item.id,
          quantity: itemQuantity,
          unit_price: itemPrice,
          total_price: itemTotal,
          special_instructions: item.notes || null,
        })
      }

      // Insert new order items
      const { error: itemsError } = await supabase.from("order_items").insert(orderItemsToInsert)

      if (itemsError) {
        return NextResponse.json({ success: false, error: "Failed to add items to order" }, { status: 500 })
      }

      // Update order total
      const newTotal = order.total_amount + additionalAmount
      const { error: updateError } = await supabase.from("orders").update({ total_amount: newTotal }).eq("id", orderId)

      if (updateError) {
        return NextResponse.json({ success: false, error: "Failed to update order total" }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: "Items added to order successfully",
        new_total: newTotal,
      })
    } else if (action === "complete") {
      // Mark order as completed
      const { error: completeError } = await supabase
        .from("orders")
        .update({ order_status: "completed" })
        .eq("id", orderId)

      if (completeError) {
        return NextResponse.json({ success: false, error: "Failed to complete order" }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: "Order completed successfully",
      })
    } else {
      return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 })
    }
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
