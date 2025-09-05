"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Search, Eye, Clock, ChefHat, AlertCircle, RefreshCw, Calendar, Printer } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { supabase } from "@/lib/supabase-client"
import { useAuth } from "@/contexts/auth-context" // Updated import path

interface OrderItem {
  id: string
  menu_item_id: string
  quantity: number
  unit_price: number
  total_price: number
  special_instructions?: string
  menu_items?: {
    name: string
    description?: string
    vat_rate: number
  }
}

interface Order {
  id: string
  restaurant_id: string
  staff_id?: string
  table_number?: string
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  order_status: string
  total_amount: number
  payment_status: string
  notes?: string
  created_at: string
  updated_at: string
  order_items: OrderItem[]
  users?: {
    first_name: string
    last_name: string
  }
}

interface VATBreakdown {
  [key: string]: {
    rate: number
    subtotal: number
    vatAmount: number
  }
}

export default function OrdersPage() {
  const { userData } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState("today")

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchOrders()
    }
  }, [userData?.restaurant_id])

  const fetchOrders = async () => {
    try {
      setRefreshing(true)
      console.log("Fetching orders...")

      // Get current user session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError) {
        console.error("Session error:", sessionError)
        throw new Error("Authentication failed")
      }

      if (!session) {
        console.error("No session found")
        throw new Error("No authentication session")
      }

      console.log("Session found, user:", session.user.id)

      // Get user's restaurant from auth context instead of separate query
      const restaurantId = userData?.restaurant_id

      if (!restaurantId) {
        console.error("No restaurant found for user")
        throw new Error("No restaurant found")
      }

      console.log("Restaurant ID:", restaurantId)

      // Fetch orders directly using Supabase client
      const { data: ordersData, error: ordersError } = await supabase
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
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: false })
        .limit(100)

      if (ordersError) {
        console.error("Orders query error:", ordersError)
        throw new Error("Failed to fetch orders from database")
      }

      console.log("Orders fetched successfully:", ordersData?.length || 0)
      setOrders(ordersData || [])
      setError("")
    } catch (error: any) {
      console.error("Error fetching orders:", error)
      setError(error.message || "Failed to load orders")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    filterOrders()
  }, [orders, searchTerm, activeTab])

  const filterOrders = () => {
    let filtered = orders

    // Filter by date (today vs past)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (activeTab === "today") {
      filtered = filtered.filter((order) => {
        const orderDate = new Date(order.created_at)
        orderDate.setHours(0, 0, 0, 0)
        return orderDate.getTime() === today.getTime()
      })
    } else {
      filtered = filtered.filter((order) => {
        const orderDate = new Date(order.created_at)
        orderDate.setHours(0, 0, 0, 0)
        return orderDate.getTime() < today.getTime()
      })
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customer_phone?.includes(searchTerm) ||
          order.customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.table_number?.includes(searchTerm) ||
          order.id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredOrders(filtered)
  }

  const calculateOrderTotals = (order: Order) => {
    let subtotal = 0
    const vatBreakdown: VATBreakdown = {}
    let totalVat = 0

    // Calculate subtotal and VAT breakdown by rate
    order.order_items.forEach((item) => {
      // Get VAT rate - ensure it's a proper decimal
      let vatRate = item.menu_items?.vat_rate || 0.19

      // If the VAT rate is stored as a whole number (like 7 instead of 0.07), convert it
      if (vatRate > 1) {
        vatRate = vatRate / 100
      }

      const vatRatePercent = Math.round(vatRate * 100) // Convert to percentage for display
      const vatRateKey = `${vatRatePercent}%`

      // The item.total_price is WITHOUT VAT (net amount)
      // We need to ADD VAT to get the final price
      const netAmount = item.total_price // This is the price without VAT
      const vatAmount = netAmount * vatRate // Calculate VAT amount

      subtotal += netAmount

      if (!vatBreakdown[vatRateKey]) {
        vatBreakdown[vatRateKey] = {
          rate: vatRate,
          subtotal: 0,
          vatAmount: 0,
        }
      }

      vatBreakdown[vatRateKey].subtotal += netAmount
      vatBreakdown[vatRateKey].vatAmount += vatAmount
      totalVat += vatAmount
    })

    const totalWithVat = subtotal + totalVat

    return {
      subtotal,
      vatBreakdown,
      totalVat,
      totalWithVat,
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800"
      case "preparing":
        return "bg-yellow-100 text-yellow-800"
      case "ready":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getOrderStats = (ordersList: Order[]) => {
    const total = ordersList.length
    const active = ordersList.filter((o) => o.order_status === "active").length
    const preparing = ordersList.filter((o) => o.order_status === "preparing").length
    const ready = ordersList.filter((o) => o.order_status === "ready").length
    const completed = ordersList.filter((o) => o.order_status === "completed").length
    const cancelled = ordersList.filter((o) => o.order_status === "cancelled").length
    const totalRevenue = ordersList.reduce((sum, order) => {
      const { totalWithVat } = calculateOrderTotals(order)
      return sum + totalWithVat
    }, 0)

    return { total, active, preparing, ready, completed, cancelled, totalRevenue }
  }

  const todayOrders = orders.filter((order) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const orderDate = new Date(order.created_at)
    orderDate.setHours(0, 0, 0, 0)
    return orderDate.getTime() === today.getTime()
  })

  const pastOrders = orders.filter((order) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const orderDate = new Date(order.created_at)
    orderDate.setHours(0, 0, 0, 0)
    return orderDate.getTime() < today.getTime()
  })

  const todayStats = getOrderStats(todayOrders)
  const pastStats = getOrderStats(pastOrders)

  const printOrder = (order: Order) => {
    const { subtotal, vatBreakdown, totalVat, totalWithVat } = calculateOrderTotals(order)

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const vatBreakdownRows = Object.entries(vatBreakdown)
      .map(
        ([rateKey, breakdown]) => `
        <div class="total-row">
          <span>VAT ${rateKey}:</span>
          <span>€${breakdown.vatAmount.toFixed(2)}</span>
        </div>
      `,
      )
      .join("")

    const printContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Order #${order.id.slice(-8)}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .order-info { margin-bottom: 20px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .items-table th { background-color: #f2f2f2; }
          .totals { margin-top: 20px; text-align: right; }
          .total-row { margin: 5px 0; display: flex; justify-content: space-between; align-items: center; }
          .subtotal-row { border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 10px; }
          .final-total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #000; padding-top: 10px; }
          @media print { body { margin: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Restaurant Order</h1>
          <h2>Order Receipt</h2>
        </div>
        
        <div class="order-info">
          <p><strong>Order ID:</strong> #${order.id.slice(-8)}</p>
          <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${new Date(order.created_at).toLocaleTimeString()}</p>
          ${order.table_number ? `<p><strong>Table:</strong> ${order.table_number}</p>` : ""}
          ${order.customer_name ? `<p><strong>Customer:</strong> ${order.customer_name}</p>` : ""}
          ${order.customer_phone ? `<p><strong>Phone:</strong> ${order.customer_phone}</p>` : ""}
          <p><strong>Status:</strong> ${order.order_status.toUpperCase()}</p>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit Price (excl. VAT)</th>
              <th>VAT Rate</th>
              <th>Total (excl. VAT)</th>
            </tr>
          </thead>
          <tbody>
            ${order.order_items
              .map((item) => {
                let vatRate = item.menu_items?.vat_rate || 0.19
                // If the VAT rate is stored as a whole number, convert it
                if (vatRate > 1) {
                  vatRate = vatRate / 100
                }
                const vatRatePercent = Math.round(vatRate * 100)
                const netAmount = item.total_price // This is WITHOUT VAT
                const itemVat = netAmount * vatRate // Calculate VAT amount
                return `
                  <tr>
                    <td>
                      ${item.menu_items?.name || "Unknown Item"}
                      ${item.special_instructions ? `<br><small>Note: ${item.special_instructions}</small>` : ""}
                    </td>
                    <td>${item.quantity}</td>
                    <td>€${item.unit_price.toFixed(2)}</td>
                    <td>${vatRatePercent}%</td>
                    <td>€${item.total_price.toFixed(2)}</td>
                  </tr>
                `
              })
              .join("")}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row subtotal-row">
            <span>Subtotal (excl. VAT):</span>
            <span>€${subtotal.toFixed(2)}</span>
          </div>
          ${vatBreakdownRows}
          <div class="total-row">
            <span>Total VAT:</span>
            <span>€${totalVat.toFixed(2)}</span>
          </div>
          <div class="total-row final-total">
            <span><strong>Total (incl. VAT):</strong></span>
            <span><strong>€${totalWithVat.toFixed(2)}</strong></span>
          </div>
        </div>

        <div style="text-align: center; margin-top: 40px; font-size: 0.9em; color: #666;">
          Thank you for your business!
        </div>
      </body>
    </html>
  `

    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading orders...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-96">
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error Loading Orders</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={fetchOrders} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  const renderOrdersList = (ordersList: Order[], stats: any) => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-600">Total Orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">€{stats.totalRevenue.toFixed(2)}</p>
            <p className="text-sm text-gray-600">Revenue (incl. VAT)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
            <p className="text-sm text-gray-600">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-600">{stats.completed}</p>
            <p className="text-sm text-gray-600">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          <CardDescription>{activeTab === "today" ? "Today's orders" : "Past orders"}</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <ChefHat className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">
                {searchTerm
                  ? "Try adjusting your search criteria"
                  : activeTab === "today"
                    ? "No orders have been placed today"
                    : "No past orders found"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Order ID</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Table</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Items</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Payment</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Total (incl. VAT)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Time</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const { totalWithVat } = calculateOrderTotals(order)
                    return (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <span className="font-medium text-gray-900">#{order.id.slice(-8).toUpperCase()}</span>
                        </td>
                        <td className="py-3 px-4">
                          {order.customer_name ? (
                            <div>
                              <div className="font-medium text-gray-900">{order.customer_name}</div>
                              {order.customer_phone && (
                                <div className="text-sm text-gray-500">{order.customer_phone}</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">Walk-in</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {order.table_number ? (
                            <span className="font-medium">Table {order.table_number}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            {order.order_items.slice(0, 2).map((item, index) => (
                              <div key={index}>
                                {item.quantity}x {item.menu_items?.name || "Unknown Item"}
                              </div>
                            ))}
                            {order.order_items.length > 2 && (
                              <div className="text-gray-500">+{order.order_items.length - 2} more</div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusColor(order.order_status)}>{order.order_status}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getPaymentStatusColor(order.payment_status)} variant="outline">
                            {order.payment_status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-gray-900">€{totalWithVat.toFixed(2)}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-600">{formatDate(order.created_at)}</div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Order Details</DialogTitle>
                                  <DialogDescription>
                                    Order #{selectedOrder?.id.slice(-8).toUpperCase()} •{" "}
                                    {selectedOrder && formatDate(selectedOrder.created_at)}
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedOrder && (
                                  <div className="space-y-6">
                                    {/* Customer Info */}
                                    <div>
                                      <h4 className="font-medium text-gray-900 mb-3">Customer Information</h4>
                                      <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                          <span className="text-gray-600">Name:</span>
                                          <p className="font-medium">
                                            {selectedOrder.customer_name || "Walk-in Customer"}
                                          </p>
                                        </div>
                                        <div>
                                          <span className="text-gray-600">Table:</span>
                                          <p className="font-medium">{selectedOrder.table_number || "N/A"}</p>
                                        </div>
                                        <div>
                                          <span className="text-gray-600">Phone:</span>
                                          <p className="font-medium">{selectedOrder.customer_phone || "N/A"}</p>
                                        </div>
                                        <div>
                                          <span className="text-gray-600">Email:</span>
                                          <p className="font-medium">{selectedOrder.customer_email || "N/A"}</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Special Instructions */}
                                    {selectedOrder.notes && (
                                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                        <h4 className="font-medium text-red-800 mb-2 flex items-center">
                                          <AlertCircle className="w-4 h-4 mr-2" />
                                          Order Special Instructions
                                        </h4>
                                        <p className="text-red-700">{selectedOrder.notes}</p>
                                      </div>
                                    )}

                                    {/* Order Items */}
                                    <div>
                                      <h4 className="font-medium text-gray-900 mb-3">Order Items</h4>
                                      <div className="space-y-3">
                                        {selectedOrder.order_items.map((item, index) => {
                                          let vatRate = item.menu_items?.vat_rate || 0.19
                                          // If the VAT rate is stored as a whole number, convert it
                                          if (vatRate > 1) {
                                            vatRate = vatRate / 100
                                          }
                                          const vatRatePercent = Math.round(vatRate * 100)
                                          const netAmount = item.total_price // This is WITHOUT VAT
                                          const itemVat = netAmount * vatRate // Calculate VAT amount
                                          return (
                                            <div
                                              key={index}
                                              className="flex justify-between items-start p-3 bg-gray-50 rounded-lg"
                                            >
                                              <div className="flex-1">
                                                <p className="font-medium text-gray-900">
                                                  {item.quantity}x {item.menu_items?.name || "Unknown Item"}
                                                </p>
                                                {item.menu_items?.description && (
                                                  <p className="text-sm text-gray-600 mt-1">
                                                    {item.menu_items.description}
                                                  </p>
                                                )}
                                                <p className="text-xs text-gray-500 mt-1">
                                                  VAT Rate: {vatRatePercent}% • VAT Amount: €{itemVat.toFixed(2)}
                                                </p>
                                                {item.special_instructions && (
                                                  <div className="bg-yellow-100 border border-yellow-300 rounded-md p-2 mt-2">
                                                    <p className="text-xs font-medium text-yellow-800 mb-1">
                                                      Special Instructions:
                                                    </p>
                                                    <p className="text-sm text-yellow-700">
                                                      {item.special_instructions}
                                                    </p>
                                                  </div>
                                                )}
                                              </div>
                                              <div className="text-right ml-4">
                                                <p className="font-medium text-gray-900">
                                                  €{item.total_price.toFixed(2)}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                  €{item.unit_price.toFixed(2)} each
                                                </p>
                                              </div>
                                            </div>
                                          )
                                        })}
                                      </div>
                                    </div>

                                    {/* Order Summary */}
                                    <div className="border-t pt-4">
                                      <div className="flex justify-between items-center mb-2">
                                        <span className="text-gray-600">Status:</span>
                                        <Badge className={getStatusColor(selectedOrder.order_status)}>
                                          {selectedOrder.order_status}
                                        </Badge>
                                      </div>
                                      <div className="flex justify-between items-center mb-2">
                                        <span className="text-gray-600">Payment Status:</span>
                                        <Badge
                                          className={getPaymentStatusColor(selectedOrder.payment_status)}
                                          variant="outline"
                                        >
                                          {selectedOrder.payment_status}
                                        </Badge>
                                      </div>

                                      {/* VAT Calculation */}
                                      {(() => {
                                        const { subtotal, vatBreakdown, totalVat, totalWithVat } =
                                          calculateOrderTotals(selectedOrder)
                                        return (
                                          <div className="space-y-2 mt-4 pt-4 border-t">
                                            <div className="flex justify-between items-center">
                                              <span className="text-gray-600">Subtotal (excl. VAT):</span>
                                              <span className="font-medium">€{subtotal.toFixed(2)}</span>
                                            </div>
                                            {Object.entries(vatBreakdown).map(([rateKey, breakdown]) => (
                                              <div key={rateKey} className="flex justify-between items-center">
                                                <span className="text-gray-600">VAT {rateKey}:</span>
                                                <span className="font-medium">€{breakdown.vatAmount.toFixed(2)}</span>
                                              </div>
                                            ))}
                                            <div className="flex justify-between items-center">
                                              <span className="text-gray-600">Total VAT:</span>
                                              <span className="font-medium">€{totalVat.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-lg font-bold pt-2 border-t">
                                              <span>Total (incl. VAT):</span>
                                              <span>€{totalWithVat.toFixed(2)}</span>
                                            </div>
                                          </div>
                                        )
                                      })()}
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Button variant="outline" size="sm" onClick={() => printOrder(order)}>
                              <Printer className="w-4 h-4 mr-1" />
                              Print
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
            <p className="text-gray-600">Manage and track all your restaurant orders</p>
          </div>
          <Button onClick={fetchOrders} variant="outline" disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by customer name, phone, email, table, or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="today" className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              Today ({todayOrders.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Past Orders ({pastOrders.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="today">{renderOrdersList(todayOrders, todayStats)}</TabsContent>
          <TabsContent value="past">{renderOrdersList(pastOrders, pastStats)}</TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
