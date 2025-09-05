import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase-client"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ restaurantId: string }> }
) {
  try {
    const { restaurantId } = await params

    if (!restaurantId) {
      return NextResponse.json(
        { success: false, error: "Restaurant ID is required" },
        { status: 400 }
      )
    }

    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database connection failed" },
        { status: 500 }
      )
    }

    // Fetch active offers first (priority)
    const { data: offersData, error: offersError } = await supabase
      .from('offers')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (offersError && offersError.code !== 'PGRST116') {
      console.error('Error fetching offers:', offersError)
    }

    // If no offers available, fetch daily special as fallback
    let dailySpecialData = null
    if (!offersData || offersData.length === 0) {
      const { data, error } = await supabase
        .from('daily_specials')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching daily special:', error)
      } else {
        dailySpecialData = data
      }
    }

    return NextResponse.json({
      success: true,
      offers: offersData || [],
      dailySpecial: dailySpecialData,
      hasOffers: offersData && offersData.length > 0
    })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
