import { oneSignalEmail } from "@/lib/onesignal-email"
import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

// Create Supabase client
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
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get("restaurant_id")

    if (!restaurantId) {
      return NextResponse.json({ success: false, error: "Restaurant ID is required" }, { status: 400 })
    }

    const supabase = createSupabaseClient()

    // Fetch reservations for the restaurant
    const { data: reservations, error: reservationsError } = await supabase
      .from("reservations")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("reservation_date", { ascending: false })
      .order("reservation_time", { ascending: false })

    if (reservationsError) {
      console.error("Reservations query error:", reservationsError)
      return NextResponse.json({ success: false, error: "Failed to fetch reservations" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      reservations: reservations || [],
    })
  } catch (error) {
    console.error("Error in reservations API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log("=== RESERVATION API START ===")
    console.log("Received reservation data:", JSON.stringify(body, null, 2))

    const {
      restaurant_id,
      customer_name,
      customer_email,
      customer_phone,
      reservation_date,
      reservation_time,
      number_of_guests,
      special_requests,
    } = body

    // Validate required fields including phone
    if (
      !restaurant_id ||
      !customer_name ||
      !customer_email ||
      !customer_phone ||
      !reservation_date ||
      !reservation_time ||
      !number_of_guests
    ) {
      console.log("❌ Missing required fields:", {
        restaurant_id: !!restaurant_id,
        customer_name: !!customer_name,
        customer_email: !!customer_email,
        customer_phone: !!customer_phone,
        reservation_date: !!reservation_date,
        reservation_time: !!reservation_time,
        number_of_guests: !!number_of_guests,
      })
      return NextResponse.json(
        { success: false, error: "Missing required fields including phone number" },
        { status: 400 },
      )
    }

    const supabase = createSupabaseClient()

    // Get restaurant details for email notification
    console.log("🔍 Fetching restaurant details for ID:", restaurant_id)
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, name, email")
      .eq("id", restaurant_id)
      .single()

    if (restaurantError || !restaurant) {
      console.error("❌ Restaurant query error:", restaurantError)
      return NextResponse.json({ success: false, error: "Restaurant not found" }, { status: 404 })
    }

    console.log("✅ Restaurant found:", {
      id: restaurant.id,
      name: restaurant.name,
      email: restaurant.email,
    })

    // Insert reservation
    console.log("💾 Creating reservation in database...")
    const { data: reservation, error: insertError } = await supabase
      .from("reservations")
      .insert({
        restaurant_id,
        customer_name,
        customer_email,
        customer_phone,
        reservation_date,
        reservation_time,
        number_of_guests: Number.parseInt(number_of_guests),
        special_requests: special_requests || null,
        status: "pending",
      })
      .select()
      .single()

    if (insertError) {
      console.error("❌ Reservation insert error:", insertError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create reservation",
          details: insertError.message,
        },
        { status: 500 },
      )
    }

    console.log("✅ Reservation created successfully:", reservation.id)

    // Send email notification to restaurant owner
    let emailResult = { success: false, error: "No email address" }

    if (restaurant?.email) {
      try {
        console.log("📧 Preparing to send email notification...")
        console.log("Restaurant email:", restaurant.email)
        console.log("Restaurant name:", restaurant.name)

        const reservationEmailTemplate = {
          subject: `🍽️ New Reservation Request - ${restaurant.name}`,
          html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🍽️ New Reservation</h1>
            <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 16px;">You have a new booking request!</p>
          </div>
          
          <div style="padding: 30px; background-color: #ffffff;">
            <p style="font-size: 18px; color: #333; margin-bottom: 25px;">
              Hello! You have received a new reservation request for <strong style="color: #667eea;">${restaurant.name}</strong>.
            </p>
            
            <div style="background-color: #f8f9ff; padding: 25px; border-radius: 10px; margin: 25px 0; border-left: 5px solid #667eea;">
              <h3 style="color: #667eea; margin-top: 0; font-size: 20px;">📋 Reservation Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555; width: 40%;">👤 Customer Name:</td>
                  <td style="padding: 8px 0; color: #333;">${customer_name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555;">📧 Email:</td>
                  <td style="padding: 8px 0; color: #333;">${customer_email}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555;">📱 Phone:</td>
                  <td style="padding: 8px 0; color: #333;">${customer_phone}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555;">📅 Date:</td>
                  <td style="padding: 8px 0; color: #333; font-weight: bold;">${reservation_date}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555;">🕐 Time:</td>
                  <td style="padding: 8px 0; color: #333; font-weight: bold;">${reservation_time}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555;">👥 Guests:</td>
                  <td style="padding: 8px 0; color: #333; font-weight: bold;">${number_of_guests}</td>
                </tr>
                ${
                  special_requests
                    ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #555; vertical-align: top;">💬 Special Requests:</td>
                  <td style="padding: 8px 0; color: #333;">${special_requests}</td>
                </tr>
                `
                    : ""
                }
              </table>
            </div>
            
            <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; border-left: 4px solid #ffc107; margin: 25px 0;">
              <p style="margin: 0; color: #856404; font-weight: bold;">⚡ Action Required:</p>
              <p style="margin: 10px 0 0 0; color: #856404;">Please contact the customer as soon as possible to confirm this reservation.</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="tel:${customer_phone}" style="background-color: #28a745; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin: 0 10px; display: inline-block;">📞 Call Customer</a>
              <a href="mailto:${customer_email}" style="background-color: #007bff; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin: 0 10px; display: inline-block;">📧 Email Customer</a>
            </div>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
            <p style="color: #6c757d; font-size: 14px; margin: 0;">
              This is an automated notification from your restaurant management system.<br>
              <strong>BitePOS</strong> - Making restaurant management easier
            </p>
          </div>
        </div>
      `,
        }

        console.log("📤 Sending email via OneSignal...")
        emailResult = await oneSignalEmail({
          to: restaurant.email,
          subject: reservationEmailTemplate.subject,
          html: reservationEmailTemplate.html,
        })

        console.log("📧 Email Result:", JSON.stringify(emailResult, null, 2))

        if (emailResult.success) {
          console.log("✅ SUCCESS: Reservation notification email sent to:", restaurant.email)
        } else {
          console.error("❌ FAILED: Email sending failed:", emailResult.error)
          console.error("Full error details:", emailResult)
        }
      } catch (emailError) {
        console.error("❌ EXCEPTION in email sending:", emailError)
        console.error("Error stack:", emailError instanceof Error ? emailError.stack : "No stack trace")
        emailResult = {
          success: false,
          error: `Email exception: ${emailError instanceof Error ? emailError.message : "Unknown error"}`,
        }
      }
    } else {
      console.log("❌ No email address found for restaurant:", restaurant?.name || "Unknown")
      console.log("Restaurant data:", restaurant)
    }

    console.log("=== RESERVATION API END ===")

    // Return success regardless of email status, but include email info
    return NextResponse.json({
      success: true,
      reservation,
      message: "Reservation created successfully",
      emailSent: emailResult.success,
      emailError: emailResult.success ? null : emailResult.error,
    })
  } catch (error) {
    console.error("❌ Error creating reservation:", error)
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
