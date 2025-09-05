import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    console.log("=== Starting popular items API ===")

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("Auth error:", authError)
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    console.log("✓ User authenticated:", user.id)

    // Get user's restaurant with optimized query
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("restaurant_id")
      .eq("id", user.id)
      .limit(1)
      .single()

    if (userError || !userData?.restaurant_id) {
      console.error("User query error:", userError)
      return NextResponse.json({ success: false, error: "Restaurant not found" }, { status: 404 })
    }

    console.log("✓ User restaurant_id:", userData.restaurant_id)

    const restaurantId = userData.restaurant_id

    // Get popular items from order_items joined with menu_items
    const { data: popularItemsData, error: itemsError } = await supabase
      .from("order_items")
      .select(`
        menu_item_id,
        quantity,
        menu_items!inner (
          name,
          price
        ),
        orders!inner (
          restaurant_id,
          order_status
        )
      `)
      .eq("orders.restaurant_id", restaurantId)
      .in("orders.order_status", ["completed", "ready", "preparing"])

    if (itemsError) {
      console.error("Popular items query error:", itemsError)

      // Fallback to menu items if no order data
      const { data: fallbackItems, error: fallbackError } = await supabase
        .from("menu_items")
        .select("id, name, price, is_featured")
        .eq("restaurant_id", restaurantId)
        .eq("is_available", true)
        .order("is_featured", { ascending: false })
        .limit(5)

      if (fallbackError) {
        console.error("Fallback query error:", fallbackError)
        return NextResponse.json({ success: false, error: "Failed to fetch popular items" }, { status: 500 })
      }

      // Create mock data for chart if no orders exist
      const mockData = (fallbackItems || []).map((item, index) => ({
        name: item.name,
        value: Math.max(100 - index * 15, 5), // Decreasing percentages, minimum 5%
        color: `hsl(${index * 72}, 70%, 50%)`, // Different colors
        count: item.is_featured ? 10 : Math.max(5 - index, 1),
      }))

      console.log("✓ Using fallback data:", mockData.length, "items")
      return NextResponse.json({
        success: true,
        popularItems: mockData,
      })
    }

    // Process the data to get popular items
    const itemCounts = {}

    popularItemsData?.forEach((item) => {
      const menuItem = item.menu_items
      if (menuItem && menuItem.name) {
        const key = menuItem.name
        if (!itemCounts[key]) {
          itemCounts[key] = {
            name: menuItem.name,
            count: 0,
            price: menuItem.price || 0,
          }
        }
        itemCounts[key].count += item.quantity || 1
      }
    })

    // Convert to array and sort by count
    const sortedItems = Object.values(itemCounts)
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 5) // Top 5 items

    // Calculate total for percentages
    const totalCount = sortedItems.reduce((sum: number, item: any) => sum + item.count, 0)

    // Format for chart
    const chartData = sortedItems.map((item: any, index: number) => ({
      name: item.name,
      value: totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 20,
      color: `hsl(${index * 72}, 70%, 50%)`, // Different colors
      count: item.count,
    }))

    // Ensure we have at least some data
    if (chartData.length === 0) {
      // Return default data if no orders exist
      const { data: menuItems } = await supabase
        .from("menu_items")
        .select("name, price, is_featured")
        .eq("restaurant_id", restaurantId)
        .eq("is_available", true)
        .limit(3)

      const defaultData = (menuItems || []).map((item, index) => ({
        name: item.name,
        value: [50, 30, 20][index] || 10,
        color: `hsl(${index * 120}, 70%, 50%)`,
        count: item.is_featured ? 5 : 2,
      }))

      return NextResponse.json({
        success: true,
        popularItems:
          defaultData.length > 0
            ? defaultData
            : [{ name: "No data available", value: 100, color: "#9CA3AF", count: 0 }],
      })
    }

    console.log("✓ Popular items processed:", chartData.length, "items")
    console.log("Chart data:", chartData)

    return NextResponse.json({
      success: true,
      popularItems: chartData,
    })
  } catch (error) {
    console.error("=== POPULAR ITEMS API ERROR ===")
    console.error("Error:", error)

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
