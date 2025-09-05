import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { status, chef_id } = body

    console.log("Updating order status:", { orderId, status, chef_id })

    if (!orderId || !status) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID and status are required",
        },
        { status: 400 },
      )
    }

    // Validate status is one of the allowed values
    const validStatuses = ["active", "preparing", "ready", "completed", "cancelled"]
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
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

    // Update order status with chef information
    const updateData: any = {
      order_status: status,
      updated_at: new Date().toISOString(),
    }

    // Add timestamps for different status changes
    if (status === "preparing") {
      updateData.started_preparing_at = new Date().toISOString()
      if (chef_id) {
        updateData.chef_id = chef_id
      }
    } else if (status === "ready") {
      updateData.ready_at = new Date().toISOString()
    } else if (status === "completed") {
      updateData.completed_at = new Date().toISOString()
    }

    console.log("Update data:", updateData)

    const { error: updateError } = await supabase.from("orders").update(updateData).eq("id", orderId)

    if (updateError) {
      console.error("Error updating order status:", updateError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to update order status",
          details: updateError.message,
        },
        { status: 500 },
      )
    }

    console.log(`Order ${orderId} status updated to ${status}`)

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${status}`,
    })
  } catch (error: any) {
    console.error("Chef order update API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
