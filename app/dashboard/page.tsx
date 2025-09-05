"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Eye,
  Edit,
  TrendingDown,
} from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"
import { useLanguage } from "@/contexts/language-context"
import { supabase } from "@/lib/supabase-client"
import Link from "next/link"

// Mock data for charts
const orderTrends = [
  { name: "Mon", orders: 12, revenue: 450 },
  { name: "Tue", orders: 19, revenue: 680 },
  { name: "Wed", orders: 15, revenue: 520 },
  { name: "Thu", orders: 25, revenue: 890 },
  { name: "Fri", orders: 32, revenue: 1200 },
  { name: "Sat", orders: 45, revenue: 1650 },
  { name: "Sun", orders: 38, revenue: 1400 },
]

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-800"
    case "preparing":
      return "bg-blue-100 text-blue-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "active":
      return "bg-blue-100 text-blue-800"
    case "cancelled":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
      return <CheckCircle className="w-4 h-4" />
    case "preparing":
      return <Clock className="w-4 h-4" />
    case "active":
      return <Clock className="w-4 h-4" />
    case "pending":
      return <AlertCircle className="w-4 h-4" />
    case "cancelled":
      return <XCircle className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

export default function DashboardPage() {
  const { user, userData, restaurant, loading: authLoading, ready } = useAuth()
  const { t } = useLanguage()
  
  // Debug logging
  console.log("🏠 Dashboard render:", {
    user: !!user,
    userData: !!userData,
    restaurant: !!restaurant,
    authLoading,
    ready,
    restaurant_id: userData?.restaurant_id
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [popularItems, setPopularItems] = useState([])
  const [popularItemsLoading, setPopularItemsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeCustomers: 0,
    avgOrderValue: 0,
    ordersChange: 0,
    revenueChange: 0,
    customersChange: 0,
    avgOrderChange: 0,
  })
  const [statsLoading, setStatsLoading] = useState(true)

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const orderDate = new Date(dateString)
    const diffInMinutes = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hr ago`
    return `${Math.floor(diffInMinutes / 1440)} day ago`
  }

  const formatPercentageChange = (change: number) => {
    const isPositive = change >= 0
    const icon = isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />
    const color = isPositive ? "text-green-600" : "text-red-600"
    const sign = isPositive ? "+" : ""

    return (
      <p className={`text-sm flex items-center mt-1 ${color}`}>
        {icon}
        {sign}
        {change}% from last week
      </p>
    )
  }

  useEffect(() => {
    const fetchPopularItems = async () => {
      if (!userData?.restaurant_id) {
        console.log("No restaurant ID available for popular items")
        setPopularItemsLoading(false)
        return
      }

      try {
        setPopularItemsLoading(true)
        console.log("=== Fetching popular items directly ===")

        // Get current session
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError || !session?.user) {
          console.error("Session error:", sessionError)
          setPopularItems([{ name: "No data available", value: 100, color: "#9CA3AF", count: 0 }])
          return
        }

        console.log("✓ Session authenticated:", session.user.id)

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
          .eq("orders.restaurant_id", userData.restaurant_id)
          .in("orders.order_status", ["completed", "ready", "preparing"])

        if (itemsError) {
          console.error("Popular items query error:", itemsError)

          // Fallback to menu items if no order data
          const { data: fallbackItems, error: fallbackError } = await supabase
            .from("menu_items")
            .select("id, name, price, is_featured")
            .eq("restaurant_id", userData.restaurant_id)
            .eq("is_available", true)
            .order("is_featured", { ascending: false })
            .limit(5)

          if (fallbackError) {
            console.error("Fallback query error:", fallbackError)
            setPopularItems([{ name: "No data available", value: 100, color: "#9CA3AF", count: 0 }])
            return
          }

          // Create mock data for chart if no orders exist
          const mockData = (fallbackItems || []).map((item, index) => ({
            name: item.name,
            value: Math.max(100 - index * 15, 5), // Decreasing percentages, minimum 5%
            color: `hsl(${index * 72}, 70%, 50%)`, // Different colors
            count: item.is_featured ? 10 : Math.max(5 - index, 1),
          }))

          console.log("✓ Using fallback data:", mockData.length, "items")
          setPopularItems(mockData)
          return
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
            .eq("restaurant_id", userData.restaurant_id)
            .eq("is_available", true)
            .limit(3)

          const defaultData = (menuItems || []).map((item, index) => ({
            name: item.name,
            value: [50, 30, 20][index] || 10,
            color: `hsl(${index * 120}, 70%, 50%)`,
            count: item.is_featured ? 5 : 2,
          }))

          setPopularItems(
            defaultData.length > 0
              ? defaultData
              : [{ name: "No data available", value: 100, color: "#9CA3AF", count: 0 }],
          )
          return
        }

        console.log("✓ Popular items processed:", chartData.length, "items")
        console.log("Chart data:", chartData)
        setPopularItems(chartData)
      } catch (error) {
        console.error("Error fetching popular items:", error)
        setPopularItems([{ name: "No data available", value: 100, color: "#9CA3AF", count: 0 }])
      } finally {
        setPopularItemsLoading(false)
      }
    }

    if (userData?.restaurant_id) {
      fetchPopularItems()
    }
  }, [userData?.restaurant_id])

  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (!userData?.restaurant_id) {
        console.log("No restaurant ID available for stats")
        setStatsLoading(false)
        return
      }

      try {
        setStatsLoading(true)
        const response = await fetch(`/api/dashboard-stats?restaurant_id=${userData.restaurant_id}`)
        const data = await response.json()

        if (data.success && data.stats) {
          setStats(data.stats)
        } else {
          console.error("Failed to fetch dashboard stats:", data.error)
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error)
      } finally {
        setStatsLoading(false)
      }
    }

    if (userData?.restaurant_id) {
      fetchDashboardStats()
    }
  }, [userData?.restaurant_id])

  useEffect(() => {
    const fetchRecentOrders = async () => {
      if (!userData?.restaurant_id) {
        console.log("No restaurant ID available for orders")
        setOrdersLoading(false)
        return
      }

      try {
        setOrdersLoading(true)
        console.log("=== Fetching recent orders directly ===")

        // Get current session
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError || !session?.user) {
          console.error("Session error:", sessionError)
          setRecentOrders([])
          return
        }

        console.log("✓ Session authenticated for orders:", session.user.id)

        // Fetch recent orders directly
        const { data: ordersData, error: ordersError } = await supabase
          .from("orders")
          .select(`
           id,
           customer_name,
           table_number,
           total_amount,
           order_status,
           created_at,
           notes,
           order_items (
             id,
             quantity,
             menu_items (
               name,
               price
             )
           )
         `)
          .eq("restaurant_id", userData.restaurant_id)
          .order("created_at", { ascending: false })
          .limit(4)

        if (ordersError) {
          console.error("Orders query error:", ordersError)
          setRecentOrders([])
          return
        }

        // Transform the data to match the existing UI format
        const transformedOrders = (ordersData || []).map((order: any) => {
          // Calculate time ago
          const timeAgo = getTimeAgo(order.created_at)

          // Format items list
          const itemsList =
            order.order_items
              ?.map((item: any) => `${item.quantity}x ${item.menu_items?.name || "Unknown Item"}`)
              .join(", ") || "No items"

          return {
            id: order.id,
            customer: order.customer_name || "Walk-in Customer",
            items: itemsList,
            total: Number.parseFloat(order.total_amount || 0),
            status: order.order_status,
            time: timeAgo,
          }
        })

        console.log("✓ Recent orders processed:", transformedOrders.length, "orders")
        setRecentOrders(transformedOrders)
      } catch (error) {
        console.error("Error fetching recent orders:", error)
        setRecentOrders([])
      } finally {
        setOrdersLoading(false)
      }
    }

    if (userData?.restaurant_id) {
      fetchRecentOrders()
    }
  }, [userData?.restaurant_id])

  // Show loading if auth is still loading
  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  // Show error if no user data or restaurant
  if (!userData || !userData.restaurant_id) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Unable to load dashboard data</p>
            <p className="text-sm text-gray-500 mb-4">Restaurant information is missing</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">
            {t("welcomeBack")}, {userData?.first_name || "Restaurant Owner"}! 👋
          </h1>
          <p className="text-primary-100 text-lg">
            {userData?.restaurant_id
              ? `Managing Restaurant ID ${userData.restaurant_id}`
              : "Ready to manage your restaurant"}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Total Orders</p>
                  <p className="text-3xl font-bold text-blue-900">{statsLoading ? "..." : stats.totalOrders}</p>
                  {!statsLoading && formatPercentageChange(stats.ordersChange)}
                </div>
                <div className="bg-blue-500 p-3 rounded-full">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Total Revenue</p>
                  <p className="text-3xl font-bold text-green-900">
                    {statsLoading ? "..." : `€${stats.totalRevenue.toFixed(2)}`}
                  </p>
                  {!statsLoading && formatPercentageChange(stats.revenueChange)}
                </div>
                <div className="bg-green-500 p-3 rounded-full">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">Active Customers</p>
                  <p className="text-3xl font-bold text-purple-900">{statsLoading ? "..." : stats.activeCustomers}</p>
                  {!statsLoading && formatPercentageChange(stats.customersChange)}
                </div>
                <div className="bg-purple-500 p-3 rounded-full">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">Avg Order Value</p>
                  <p className="text-3xl font-bold text-orange-900">
                    {statsLoading ? "..." : `€${stats.avgOrderValue.toFixed(2)}`}
                  </p>
                  {!statsLoading && formatPercentageChange(stats.avgOrderChange)}
                </div>
                <div className="bg-orange-500 p-3 rounded-full">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Order Trends</CardTitle>
              <CardDescription>Daily orders and revenue for the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={orderTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="orders"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Popular Items Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Popular Items</CardTitle>
              <CardDescription>Most ordered items this week</CardDescription>
            </CardHeader>
            <CardContent>
              {popularItemsLoading ? (
                <div className="flex items-center justify-center h-[300px]">
                  <div className="text-gray-500">Loading popular items...</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={popularItems}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      style={{ fontSize: "10px" }}
                    >
                      {popularItems.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, props) => [`${value}% (${props.payload.count} orders)`, "Percentage"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Orders */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest orders from your restaurant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ordersLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="text-gray-500">Loading recent orders...</div>
                  </div>
                ) : recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow bg-white border-l-4 border-l-blue-500"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="font-semibold text-gray-900">{order.customer}</p>
                            <p className="text-sm text-gray-600">{order.items}</p>
                            <p className="text-xs text-gray-500">{order.time}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <p className="font-bold text-lg">€{order.total.toFixed(2)}</p>
                        <Badge className={`${getStatusColor(order.status)} flex items-center space-x-1`}>
                          {getStatusIcon(order.status)}
                          <span className="capitalize">{order.status}</span>
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center p-8">
                    <div className="text-gray-500">No recent orders found</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/menu-management">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Menu Item
                </Button>
              </Link>
              <Link href="/orders">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View All Orders
                </Button>
              </Link>
              <Link href="/staff">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Staff
                </Button>
              </Link>
              <Link href="/settings">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Update Restaurant Info
                </Button>
              </Link>
              <Link href="/analytics">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
