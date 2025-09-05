import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// Create Supabase client with proper error handling
function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables")
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export async function GET(request: Request) {
  try {
    console.log("Orders API: Starting request")

    // Create Supabase client
    let supabase
    try {
      supabase = createSupabaseClient()
    } catch (error) {
      console.error("Orders API: Failed to create Supabase client:", error)
      return NextResponse.json({ success: false, error: "Database configuration error" }, { status: 500 })
    }

    // Get auth header from request
    const authHeader = request.headers.get("authorization")
    console.log("Orders API: Auth header present:", !!authHeader)

    // Get current user with better error handling
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader?.replace("Bearer ", ""))

    if (authError) {
      console.error("Orders API: Auth error:", authError)
      return NextResponse.json({ success: false, error: "Authentication failed" }, { status: 401 })
    }

    if (!user) {
      console.log("Orders API: No user found")
      return NextResponse.json({ success: false, error: "No user found" }, { status: 401 })
    }

    console.log("Orders API: User authenticated:", user.id)

    // Get user's restaurant with better error handling
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("restaurant_id")
      .eq("id", user.id)
      .limit(1)
      .single()

    if (userError) {
      console.error("Orders API: User query error:", userError)
      return NextResponse.json({ success: false, error: "User query failed" }, { status: 500 })
    }

    if (!userData?.restaurant_id) {
      console.log("Orders API: No restaurant found for user")
      return NextResponse.json({ success: false, error: "No restaurant found for user" }, { status: 404 })
    }

    console.log("Orders API: Restaurant ID:", userData.restaurant_id)

    // Get orders for the restaurant with optimized query - include VAT rate
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(`
        id,
        table_number,
        customer_name,
        customer_phone,
        customer_email,
        order_status,
        total_amount,
        payment_status,
        notes,
        created_at,
        order_items!inner (
          id,
          quantity,
          unit_price,
          total_price,
          special_instructions,
          menu_items!inner (
            name,
            description,
            vat_rate
          )
        )
      `)
      .eq("restaurant_id", userData.restaurant_id)
      .order("created_at", { ascending: false })
      .limit(100) // Limit to recent 100 orders for performance

    if (ordersError) {
      console.error("Orders API: Orders query error:", ordersError)
      return NextResponse.json({ success: false, error: "Orders query failed" }, { status: 500 })
    }

    console.log("Orders API: Found orders:", orders?.length || 0)

    return NextResponse.json({
      success: true,
      orders: orders || [],
    })
  } catch (error) {
    console.error("Orders API: Unexpected error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    console.log("Orders API POST: Starting request")

    // Create Supabase client
    let supabase
    try {
      supabase = createSupabaseClient()
    } catch (error) {
      console.error("Orders API POST: Failed to create Supabase client:", error)
      return NextResponse.json({ success: false, error: "Database configuration error" }, { status: 500 })
    }

    const body = await request.json()

    // Extract data with fallbacks
    const restaurant_id = body.restaurant_id || body.restaurantId
    const staff_id = body.staff_id || body.staffId
    const table_number = body.table_number || body.tableNumber
    const customer_name = body.customer_name || body.customerName
    const customer_phone = body.customer_phone || body.customerPhone
    const customer_email = body.customer_email || body.customerEmail
    const notes = body.notes || body.special_instructions
    const cart_items = body.cart_items || body.cartItems || body.items || body.order_items

    // Validate required fields
    if (!restaurant_id) {
      return NextResponse.json({ success: false, error: "Restaurant ID is required" }, { status: 400 })
    }

    if (!staff_id) {
      return NextResponse.json({ success: false, error: "Staff ID is required" }, { status: 400 })
    }

    if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart items are required and must be a non-empty array" },
        { status: 400 },
      )
    }

    // Validate each cart item
    for (let i = 0; i < cart_items.length; i++) {
      const item = cart_items[i]

      if (!item.id && !item.menu_item_id) {
        return NextResponse.json(
          { success: false, error: `Cart item ${i + 1} is missing menu item ID` },
          { status: 400 },
        )
      }

      if (!item.quantity || item.quantity <= 0) {
        return NextResponse.json({ success: false, error: `Cart item ${i + 1} has invalid quantity` }, { status: 400 })
      }

      if (!item.price && item.price !== 0) {
        return NextResponse.json({ success: false, error: `Cart item ${i + 1} is missing price` }, { status: 400 })
      }
    }

    // Calculate total amount
    let total_amount = 0
    const orderItemsToInsert = []

    for (const item of cart_items) {
      const itemPrice = Number.parseFloat(item.price) || 0
      const itemQuantity = Number.parseInt(item.quantity) || 0
      const itemTotal = itemPrice * itemQuantity
      total_amount += itemTotal

      orderItemsToInsert.push({
        order_id: null, // Will be set after order creation
        menu_item_id: item.id || item.menu_item_id,
        quantity: itemQuantity,
        unit_price: itemPrice,
        total_price: itemTotal,
        special_instructions: item.notes || null,
      })
    }

    // Create the order with 'active' status instead of 'pending'
    const orderData = {
      restaurant_id: restaurant_id,
      staff_id: staff_id,
      table_number: table_number || null,
      customer_name: customer_name || null,
      customer_phone: customer_phone || null,
      customer_email: customer_email || null,
      order_status: "active", // Changed from "pending" to "active"
      total_amount: Number.parseFloat(total_amount.toFixed(2)),
      payment_status: "pending",
      notes: notes || null,
    }

    const { data: order, error: orderError } = await supabase.from("orders").insert(orderData).select("id").single()

    if (orderError) {
      console.error("Orders API POST: Order creation error:", orderError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create order in database",
          details: orderError.message,
          code: orderError.code,
        },
        { status: 500 },
      )
    }

    if (!order || !order.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Order creation failed - no ID returned",
        },
        { status: 500 },
      )
    }

    // Set order_id for all items
    orderItemsToInsert.forEach((item) => {
      item.order_id = order.id
    })

    const { data: orderItems, error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsToInsert)
      .select("*")

    if (itemsError) {
      console.error("Orders API POST: Order items creation error:", itemsError)
      // Rollback the order
      await supabase.from("orders").delete().eq("id", order.id)

      return NextResponse.json(
        {
          success: false,
          error: "Failed to create order items in database",
          details: itemsError.message,
          code: itemsError.code,
        },
        { status: 500 },
      )
    }

    console.log("Orders API POST: Order created successfully:", order.id)

    // Return success response
    const response = {
      success: true,
      order: {
        id: order.id,
        ...orderData,
        order_items: orderItems,
      },
      message: "Order created successfully",
    }

    return NextResponse.json(response)
  } catch (error: any) {
    console.error("Orders API POST: Unexpected error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 },
    )
  }
}
