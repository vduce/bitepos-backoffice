import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ authenticated: false })
    }

    // Get user details
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("setup_completed, restaurant_id")
      .eq("id", user.id)
      .single()

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        setup_completed: userData?.setup_completed || false,
        restaurant_id: userData?.restaurant_id,
      },
    })
  } catch (error) {
    console.error("Auth check error:", error)
    return NextResponse.json({ authenticated: false })
  }
}
