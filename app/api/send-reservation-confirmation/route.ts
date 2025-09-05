import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Missing Supabase environment variables")
  }

  return createClient(supabaseUrl, supabaseServiceKey)
}

export async function POST(request: Request) {
  try {
    const { reservation, restaurant_id } = await request.json()

    if (!reservation || !restaurant_id) {
      return NextResponse.json({ success: false, error: "Missing required data" }, { status: 400 })
    }

    const supabase = createSupabaseClient()

    // Get restaurant details
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("name, email, phone, address, website")
      .eq("id", restaurant_id)
      .single()

    if (restaurantError || !restaurant) {
      console.error("Restaurant fetch error:", restaurantError)
      return NextResponse.json({ success: false, error: "Restaurant not found" }, { status: 404 })
    }

    // Format date and time for email
    const reservationDate = new Date(reservation.reservation_date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })

    const reservationTime = new Date(`2000-01-01T${reservation.reservation_time}`).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })

    // Send email using OneSignal with template
    const emailResult = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${process.env.ONESIGNAL_REST_API_KEY || process.env.ONESIGNAL_API_KEY}`,
      },
      body: JSON.stringify({
        app_id: process.env.ONESIGNAL_APP_ID || process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID,
        include_email_tokens: [reservation.customer_email],
        template_id: "d3164528-eb47-42fd-88d8-49160b1692c6",
        custom_data: {
          user_name: reservation.customer_name,
          reservation_date: reservationDate,
          reservation_time: reservationTime,
          total_guest: reservation.number_of_guests.toString(),
          table_number: reservation.table_number,
          restaurant_name: restaurant.name,
          restaurant_email: restaurant.email || "info@restaurant.com",
          restaurant_website: restaurant.website || "www.restaurant.com",
          restaurant_phone: restaurant.phone || "Contact restaurant",
          restaurant_address: restaurant.address || "Restaurant address",
        },
      }),
    })

    const emailResponse = await emailResult.json()

    if (!emailResult.ok) {
      console.error("OneSignal email error:", emailResponse)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to send confirmation email",
          details: emailResponse,
        },
        { status: 500 },
      )
    }

    console.log("Reservation confirmation email sent successfully:", emailResponse)

    return NextResponse.json({
      success: true,
      message: "Reservation confirmed and email sent successfully",
      emailResponse,
    })
  } catch (error) {
    console.error("Error sending reservation confirmation:", error)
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
