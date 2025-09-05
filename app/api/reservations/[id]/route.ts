import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables")
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, table_number } = body

    console.log("Updating reservation:", { id, status, table_number })

    if (!status) {
      return NextResponse.json({ success: false, error: "Status is required" }, { status: 400 })
    }

    const supabase = createSupabaseClient()

    // Prepare update data
    const updateData: any = { status }
    if (table_number !== undefined) {
      updateData.table_number = table_number
    }

    // Update reservation status and table number
    const { data: reservation, error: updateError } = await supabase
      .from("reservations")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (updateError) {
      console.error("Reservation update error:", updateError)
      return NextResponse.json({ success: false, error: "Failed to update reservation" }, { status: 500 })
    }

    console.log("Reservation updated successfully:", reservation)

    return NextResponse.json({
      success: true,
      reservation,
      message: "Reservation updated successfully",
    })
  } catch (error) {
    console.error("Error updating reservation:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
