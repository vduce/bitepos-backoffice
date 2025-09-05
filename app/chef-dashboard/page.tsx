"use client"

import { useAuth } from "@/contexts/auth-context"
import { useEffect, useState } from "react"
import supabase from "@/lib/supabase-client"

const ChefDashboardPage = () => {
  const { userData } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchOrders()
    }
  }, [userData?.restaurant_id])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      console.log("Fetching chef orders...")

      const restaurantId = userData?.restaurant_id

      if (!restaurantId) {
        throw new Error("No restaurant found")
      }

      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select(`
          id,
          table_number,
          customer_name,
          order_status,
          created_at,
          notes,
          order_items!inner (
            id,
            quantity,
            special_instructions,
            menu_items!inner (
              name,
              description
            )
          )
        `)
        .eq("restaurant_id", restaurantId)
        .in("order_status", ["active", "preparing"])
        .order("created_at", { ascending: true })

      if (ordersError) {
        console.error("Orders query error:", ordersError)
        throw new Error("Failed to fetch orders from database")
      }

      console.log("Chef orders fetched successfully:", ordersData?.length || 0)
      setOrders(ordersData || [])
      setError("")
    } catch (error: any) {
      console.error("Error fetching orders:", error)
      setError(error.message || "Failed to load orders")
    } finally {
      setLoading(false)
    }
  }

  // ** rest of code here **

  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {/* Render orders here */}
    </div>
  )
}

export default ChefDashboardPage
