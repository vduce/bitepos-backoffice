"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Search,
  Clock,
  ShoppingCart,
  Users,
  ChefHat,
  CheckCircle,
  XCircle,
  Loader2,
  RefreshCw,
  Plus,
  Minus,
  User,
  Phone,
  Mail,
  Hash,
  FileText,
} from "lucide-react"
import { useRouter } from "next/navigation"

interface StaffSession {
  id: string
  email: string
  first_name: string
  last_name: string
  role: string
  restaurant_id: string
  restaurant_name: string
  loginTime: string
}

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category_id: string
  is_available: boolean
  prep_time_minutes: number
  allergens: string[]
  is_vegetarian: boolean
  is_vegan: boolean
  is_gluten_free: boolean
  is_non_veg: boolean
  image_url?: string
  restaurant_id: string
}

interface MenuCategory {
  id: string
  name: string
  description: string
  display_order: number
  is_active: boolean
  restaurant_id: string
}

interface Restaurant {
  id: string
  name: string
  description: string
  cuisine_type: string
  phone: string
  email: string
  primary_color: string
  secondary_color: string
}

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
}

interface OrderItem {
  id: string
  quantity: number
  unit_price: number
  total_price: number
  special_instructions?: string
  menu_items?: {
    name: string
    description: string
  }
}

interface Order {
  id: string
  restaurant_id: string
  staff_id: string
  table_number?: string
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  order_status: string
  total_amount: number
  payment_status: string
  created_at: string
  order_items: OrderItem[]
}

export default function StaffDashboard() {
  const router = useRouter()
  const [staffSession, setStaffSession] = useState<StaffSession | null>(null)
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeOrders, setActiveOrders] = useState<Order[]>([])
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null)
  const [addingToOrderId, setAddingToOrderId] = useState<string | null>(null)
  const [ordersLoading, setOrdersLoading] = useState(false)

  // Order dialog states
  const [showOrderDialog, setShowOrderDialog] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    tableNumber: "",
    notes: "",
  })

  useEffect(() => {
    // Use the correct localStorage key that matches staff login
    const sessionData = localStorage.getItem("staff_session")

    if (!sessionData) {
      router.push("/staff-login")
      return
    }

    try {
      const session = JSON.parse(sessionData)
      setStaffSession(session)

      if (session.restaurant_id && session.id) {
        loadMenuData(session.restaurant_id)
        loadActiveOrders(session.restaurant_id, session.id)
      } else {
        setError("Invalid staff session data")
        setLoading(false)
      }

      // REMOVED AUTO-REFRESH - only manual refresh now
    } catch (error) {
      localStorage.removeItem("staff_session")
      router.push("/staff-login")
    }
  }, [router])

  const loadMenuData = async (restaurantId: string) => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(`/api/staff-menu/${restaurantId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      if (!result.success) {
        throw new Error(result.error || "API returned success: false")
      }

      const { restaurant: fetchedRestaurant, categories: fetchedCategories, menuItems: fetchedItems } = result.data

      setRestaurant(fetchedRestaurant)
      setCategories(fetchedCategories || [])
      setMenuItems(fetchedItems || [])
    } catch (error: any) {
      console.error("Error loading menu data:", error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const loadActiveOrders = async (restaurantId: string, staffId: string) => {
    try {
      setOrdersLoading(true)

      const response = await fetch(`/api/staff-orders?restaurant_id=${restaurantId}&staff_id=${staffId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await response.json()

      if (result.success && result.orders) {
        setActiveOrders(result.orders)
      } else {
        setActiveOrders([])
      }
    } catch (error) {
      setActiveOrders([])
    } finally {
      setOrdersLoading(false)
    }
  }

  const addToCart = (item: MenuItem) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id)
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        )
      } else {
        return [...prevCart, { id: item.id, name: item.name, price: item.price, quantity: 1 }]
      }
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === itemId)
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map((cartItem) =>
          cartItem.id === itemId ? { ...cartItem, quantity: cartItem.quantity - 1 } : cartItem,
        )
      } else {
        return prevCart.filter((cartItem) => cartItem.id !== itemId)
      }
    })
  }

  const getCartItemQuantity = (itemId: string) => {
    const cartItem = cart.find((item) => item.id === itemId)
    return cartItem ? cartItem.quantity : 0
  }

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalCartValue = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const clearCart = () => {
    setCustomerInfo({
      name: "",
      phone: "",
      email: "",
      tableNumber: "",
      notes: "",
    })
    setCart([])
  }

  const handlePlaceOrder = () => {
    if (cart.length === 0) return
    setShowOrderDialog(true)
  }

  const submitOrder = async () => {
    if (!staffSession || cart.length === 0) return

    setOrderLoading(true)
    try {
      const orderData = {
        restaurant_id: staffSession.restaurant_id,
        staff_id: staffSession.id,
        table_number: customerInfo.tableNumber,
        customer_name: customerInfo.name,
        customer_phone: customerInfo.phone,
        customer_email: customerInfo.email,
        notes: customerInfo.notes,
        cart_items: cart,
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to place order")
      }

      // Order placed successfully
      setCurrentOrder(result.order)
      clearCart()
      setShowOrderDialog(false)
      loadActiveOrders(staffSession.restaurant_id, staffSession.id)

      // Show success message
      alert("Order placed successfully!")
    } catch (error: any) {
      console.error("Error placing order:", error)
      alert(`Error placing order: ${error.message}`)
    } finally {
      setOrderLoading(false)
    }
  }

  const startAddingToOrder = (orderId: string) => {
    setAddingToOrderId(orderId)
    // Clear cart to start fresh for adding to this order
    setCart([])
  }

  const cancelAddingToOrder = () => {
    setAddingToOrderId(null)
    setCart([])
  }

  const confirmAddToOrder = async () => {
    if (!addingToOrderId || cart.length === 0 || !staffSession) return

    try {
      const response = await fetch(`/api/staff-orders/${addingToOrderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "add_items",
          cart_items: cart,
          staff_id: staffSession.id,
          restaurant_id: staffSession.restaurant_id,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to add items to order")
      }

      clearCart()
      setAddingToOrderId(null)
      loadActiveOrders(staffSession.restaurant_id, staffSession.id)
      alert("Items added to existing order successfully!")
    } catch (error: any) {
      console.error("Error adding items to order:", error)
      alert(`Error adding items: ${error.message}`)
    }
  }

  const completeOrder = async (orderId: string) => {
    if (!staffSession) return

    try {
      const response = await fetch(`/api/staff-orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "complete",
          staff_id: staffSession.id,
          restaurant_id: staffSession.restaurant_id,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to complete order")
      }

      loadActiveOrders(staffSession.restaurant_id, staffSession.id)
      alert("Order completed successfully!")
    } catch (error: any) {
      console.error("Error completing order:", error)
      alert(`Error completing order: ${error.message}`)
    }
  }

  const handleSignOut = () => {
    localStorage.removeItem("staff_session")
    router.push("/staff-login")
  }

  const handleRetry = () => {
    if (staffSession?.restaurant_id) {
      loadMenuData(staffSession.restaurant_id)
    }
  }

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category_id === selectedCategory
    return matchesSearch && matchesCategory
  })

  const groupedItems = categories.reduce(
    (acc, category) => {
      acc[category.id] = filteredItems.filter((item) => item.category_id === category.id)
      return acc
    },
    {} as Record<string, MenuItem[]>,
  )

  const ungroupedItems = filteredItems.filter((item) => !categories.find((cat) => cat.id === item.category_id))

  // Get primary color for buttons
  const primaryColor = restaurant?.primary_color || "#3B82F6"

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading staff dashboard...</p>
        </div>
      </div>
    )
  }

  if (!staffSession) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-6 text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">Please log in as staff to access this dashboard.</p>
            <Button onClick={() => router.push("/staff-login")}>Go to Staff Login</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Staff Dashboard</h1>
              <p className="text-gray-600">
                Welcome back, {staffSession.first_name} {staffSession.last_name} •{" "}
                {restaurant?.name || staffSession.restaurant_name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <CheckCircle className="w-4 h-4 mr-1" />
                {staffSession.role}
              </Badge>
              <Button onClick={handleSignOut} variant="outline">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Card className="mb-6 bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-red-800">
                  <XCircle className="w-5 h-5 mr-2" />
                  <span className="font-medium">Error: {error}</span>
                </div>
                <Button onClick={handleRetry} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <ChefHat className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Items</p>
                  <p className="text-2xl font-bold text-gray-900">{menuItems.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Available</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {menuItems.filter((item) => item.is_available).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Orders</p>
                  <p className="text-2xl font-bold text-gray-900">{activeOrders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <ShoppingCart className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Cart Items</p>
                  <p className="text-2xl font-bold text-gray-900">{getTotalCartItems()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Adding to Order Mode Banner */}
        {addingToOrderId && (
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-blue-800">
                  <Plus className="w-5 h-5 mr-2" />
                  <span className="font-medium">
                    Adding items to existing order. Select items below and click "Confirm Add to Order".
                  </span>
                </div>
                <div className="flex space-x-2">
                  {cart.length > 0 && (
                    <Button
                      onClick={confirmAddToOrder}
                      size="sm"
                      style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                    >
                      Confirm Add to Order ({cart.length} items)
                    </Button>
                  )}
                  <Button onClick={cancelAddingToOrder} variant="outline" size="sm">
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Orders - Always show section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Active Orders ({activeOrders.length})
                {ordersLoading && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
              </span>
              <Button
                onClick={() => staffSession && loadActiveOrders(staffSession.restaurant_id, staffSession.id)}
                variant="outline"
                size="sm"
                disabled={ordersLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${ordersLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Loading active orders...</p>
              </div>
            ) : activeOrders.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Orders</h3>
                <p className="text-gray-600">All orders have been completed or no orders have been placed yet.</p>
                <Button
                  onClick={() => staffSession && loadActiveOrders(staffSession.restaurant_id, staffSession.id)}
                  variant="outline"
                  className="mt-4"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Check Again
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrders.map((order) => (
                  <Card
                    key={order.id}
                    className={`border-l-4 ${
                      addingToOrderId === order.id ? "border-l-blue-500 bg-blue-50" : "border-l-green-500"
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold">
                            {order.customer_name || "Walk-in Customer"}
                            {order.table_number && ` - Table ${order.table_number}`}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {order.order_items?.length || 0} items • €{order.total_amount?.toFixed(2) || "0.00"}
                          </p>
                          <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleTimeString()}</p>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            addingToOrderId === order.id
                              ? "bg-blue-100 text-blue-700"
                              : order.order_status === "pending"
                                ? "bg-yellow-50 text-yellow-700"
                                : "bg-green-50 text-green-700"
                          }
                        >
                          {addingToOrderId === order.id ? "Adding Items..." : order.order_status}
                        </Badge>
                      </div>

                      {/* Order Items Details */}
                      {order.order_items && order.order_items.length > 0 && (
                        <div className="mb-3 p-2 bg-gray-50 rounded">
                          <h5 className="text-xs font-medium text-gray-700 mb-2">Order Items:</h5>
                          <div className="space-y-1">
                            {order.order_items.map((item: OrderItem, index: number) => (
                              <div key={index} className="flex justify-between text-xs">
                                <span>
                                  {item.quantity}x {item.menu_items?.name || `Item ${index + 1}`}
                                </span>
                                <span>€{(item.total_price || item.unit_price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startAddingToOrder(order.id)}
                          disabled={addingToOrderId !== null}
                          className="flex-1"
                        >
                          Add Items
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => completeOrder(order.id)}
                          disabled={addingToOrderId !== null}
                          className="flex-1"
                          style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                        >
                          Complete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cart Summary */}
        {cart.length > 0 && !addingToOrderId && (
          <Card className="mb-6 bg-orange-50 border-orange-200">
            <CardHeader>
              <CardTitle className="text-orange-800 flex items-center justify-between">
                <span className="flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Current Order ({getTotalCartItems()} items)
                </span>
                <span className="text-lg font-bold">€{getTotalCartValue().toFixed(2)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-white p-2 rounded">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {item.quantity} × €{item.price.toFixed(2)}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFromCart(item.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-medium">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const menuItem = menuItems.find((mi) => mi.id === item.id)
                          if (menuItem) addToCart(menuItem)
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <Button onClick={clearCart} variant="outline" className="flex-1 bg-transparent">
                  Clear Cart
                </Button>
                <Button
                  onClick={handlePlaceOrder}
                  className="flex-1"
                  style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                >
                  Place Order
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cart Summary for Adding to Order */}
        {cart.length > 0 && addingToOrderId && (
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-800 flex items-center justify-between">
                <span className="flex items-center">
                  <Plus className="w-5 h-5 mr-2" />
                  Items to Add ({getTotalCartItems()} items)
                </span>
                <span className="text-lg font-bold">€{getTotalCartValue().toFixed(2)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-white p-2 rounded">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {item.quantity} × €{item.price.toFixed(2)}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFromCart(item.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-medium">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const menuItem = menuItems.find((mi) => mi.id === item.id)
                          if (menuItem) addToCart(menuItem)
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <Button onClick={cancelAddingToOrder} variant="outline" className="flex-1 bg-transparent">
                  Cancel
                </Button>
                <Button
                  onClick={confirmAddToOrder}
                  className="flex-1"
                  style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                >
                  Confirm Add to Order
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="sm:w-48">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items */}
        <Card>
          <CardHeader>
            <CardTitle>Menu Items ({filteredItems.length})</CardTitle>
            <CardDescription>
              {addingToOrderId
                ? "Select items to add to the existing order"
                : `Add items to cart for ${restaurant?.name || staffSession.restaurant_name}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <ChefHat className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items found</h3>
                <p className="text-gray-600">
                  {searchTerm || selectedCategory !== "all"
                    ? "Try adjusting your search or filter criteria"
                    : "No menu items are currently available"}
                </p>
                {error && (
                  <Button
                    onClick={handleRetry}
                    className="mt-4"
                    style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retry Loading
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Display by categories */}
                {categories.map((category) => {
                  const categoryItems = groupedItems[category.id] || []
                  if (categoryItems.length === 0) return null

                  return (
                    <div key={category.id}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        {category.name}
                        <Badge variant="secondary" className="ml-2">
                          {categoryItems.length}
                        </Badge>
                      </h3>
                      <div className="space-y-2">
                        {categoryItems.map((item) => (
                          <Card key={item.id} className="hover:shadow-sm transition-shadow">
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center space-x-3">
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                                      <p className="text-sm text-gray-600 truncate">{item.description}</p>
                                      <div className="flex items-center space-x-2 mt-1">
                                        <span className="text-lg font-bold text-gray-900">
                                          €{item.price.toFixed(2)}
                                        </span>
                                        <div className="flex items-center text-xs text-gray-500">
                                          <Clock className="w-3 h-3 mr-1" />
                                          {item.prep_time_minutes}min
                                        </div>
                                        <Badge
                                          variant={item.is_available ? "default" : "secondary"}
                                          className="text-xs"
                                        >
                                          {item.is_available ? "Available" : "Unavailable"}
                                        </Badge>
                                        {item.is_vegetarian && (
                                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                                            Veg
                                          </Badge>
                                        )}
                                        {item.is_non_veg && (
                                          <Badge variant="outline" className="text-xs bg-red-50 text-red-700">
                                            Non-Veg
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2 ml-4">
                                  {item.is_available && (
                                    <>
                                      {getCartItemQuantity(item.id) > 0 ? (
                                        <div className="flex items-center space-x-2">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => removeFromCart(item.id)}
                                            className="h-8 w-8 p-0"
                                          >
                                            <Minus className="h-4 w-4" />
                                          </Button>
                                          <span className="font-medium w-8 text-center">
                                            {getCartItemQuantity(item.id)}
                                          </span>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => addToCart(item)}
                                            className="h-8 w-8 p-0"
                                          >
                                            <Plus className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      ) : (
                                        <Button
                                          size="sm"
                                          onClick={() => addToCart(item)}
                                          style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                                        >
                                          <Plus className="h-4 w-4 mr-1" />
                                          {addingToOrderId ? "Add to Order" : "Add to Cart"}
                                        </Button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )
                })}

                {/* Display ungrouped items */}
                {ungroupedItems.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      Other Items
                      <Badge variant="secondary" className="ml-2">
                        {ungroupedItems.length}
                      </Badge>
                    </h3>
                    <div className="space-y-2">
                      {ungroupedItems.map((item) => (
                        <Card key={item.id} className="hover:shadow-sm transition-shadow">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                                    <p className="text-sm text-gray-600 truncate">{item.description}</p>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <span className="text-lg font-bold text-gray-900">€{item.price.toFixed(2)}</span>
                                      <div className="flex items-center text-xs text-gray-500">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {item.prep_time_minutes}min
                                      </div>
                                      <Badge variant={item.is_available ? "default" : "secondary"} className="text-xs">
                                        {item.is_available ? "Available" : "Unavailable"}
                                      </Badge>
                                      {item.is_vegetarian && (
                                        <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                                          Veg
                                        </Badge>
                                      )}
                                      {item.is_non_veg && (
                                        <Badge variant="outline" className="text-xs bg-red-50 text-red-700">
                                          Non-Veg
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2 ml-4">
                                {item.is_available && (
                                  <>
                                    {getCartItemQuantity(item.id) > 0 ? (
                                      <div className="flex items-center space-x-2">
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => removeFromCart(item.id)}
                                          className="h-8 w-8 p-0"
                                        >
                                          <Minus className="h-4 w-4" />
                                        </Button>
                                        <span className="font-medium w-8 text-center">
                                          {getCartItemQuantity(item.id)}
                                        </span>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => addToCart(item)}
                                          className="h-8 w-8 p-0"
                                        >
                                          <Plus className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    ) : (
                                      <Button
                                        size="sm"
                                        onClick={() => addToCart(item)}
                                        style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                                      >
                                        <Plus className="h-4 w-4 mr-1" />
                                        {addingToOrderId ? "Add to Order" : "Add to Cart"}
                                      </Button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Dialog */}
      <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Place Order</DialogTitle>
            <DialogDescription>Enter customer information to place the order.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="customerName" className="text-right">
                <User className="w-4 h-4 inline mr-1" />
                Name
              </Label>
              <Input
                id="customerName"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                className="col-span-3"
                placeholder="Customer name (optional)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="customerPhone" className="text-right">
                <Phone className="w-4 h-4 inline mr-1" />
                Phone
              </Label>
              <Input
                id="customerPhone"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                className="col-span-3"
                placeholder="Phone number (optional)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="customerEmail" className="text-right">
                <Mail className="w-4 h-4 inline mr-1" />
                Email
              </Label>
              <Input
                id="customerEmail"
                type="email"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                className="col-span-3"
                placeholder="Email (optional)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tableNumber" className="text-right">
                <Hash className="w-4 h-4 inline mr-1" />
                Table
              </Label>
              <Input
                id="tableNumber"
                value={customerInfo.tableNumber}
                onChange={(e) => setCustomerInfo({ ...customerInfo, tableNumber: e.target.value })}
                className="col-span-3"
                placeholder="Table number (optional)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notes" className="text-right">
                <FileText className="w-4 h-4 inline mr-1" />
                Notes
              </Label>
              <Textarea
                id="notes"
                value={customerInfo.notes}
                onChange={(e) => setCustomerInfo({ ...customerInfo, notes: e.target.value })}
                className="col-span-3"
                placeholder="Special instructions (optional)"
                rows={3}
              />
            </div>
          </div>
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-medium">Total Amount:</span>
              <span className="text-lg font-bold">€{getTotalCartValue().toFixed(2)}</span>
            </div>
            <div className="text-sm text-gray-600 mb-4">{getTotalCartItems()} items in cart</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrderDialog(false)} disabled={orderLoading}>
              Cancel
            </Button>
            <Button
              onClick={submitOrder}
              disabled={orderLoading}
              style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
            >
              {orderLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Placing Order...
                </>
              ) : (
                "Place Order"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
