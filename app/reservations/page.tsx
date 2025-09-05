"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Calendar,
  Clock,
  Users,
  Mail,
  Phone,
  MessageSquare,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock3,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useLanguage } from "@/contexts/language-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

interface Reservation {
  id: string
  customer_name: string
  customer_email: string
  customer_phone?: string
  reservation_date: string
  reservation_time: string
  number_of_guests: number
  special_requests?: string
  status: string
  created_at: string
  table_number?: string
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-green-100 text-green-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "cancelled":
      return "bg-red-100 text-red-800"
    case "completed":
      return "bg-blue-100 text-blue-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "confirmed":
      return <CheckCircle className="w-4 h-4" />
    case "pending":
      return <Clock3 className="w-4 h-4" />
    case "cancelled":
      return <XCircle className="w-4 h-4" />
    case "completed":
      return <AlertCircle className="w-4 h-4" />
    default:
      return <Clock3 className="w-4 h-4" />
  }
}

export default function ReservationsPage() {
  const { userData } = useAuth()
  const { t } = useLanguage()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [updating, setUpdating] = useState<string | null>(null)
  const [showTableDialog, setShowTableDialog] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const [tableNumber, setTableNumber] = useState("")
  const [assigningTable, setAssigningTable] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const fetchReservations = async () => {
    if (!userData?.restaurant_id) return

    try {
      setLoading(true)
      const response = await fetch(`/api/reservations?restaurant_id=${userData.restaurant_id}`, {
        headers: {
          Authorization: `Bearer ${userData?.access_token}`,
        },
      })
      const data = await response.json()

      if (data.success) {
        // Sort reservations by created_at timestamp, latest first
        const sortedReservations = data.reservations.sort((a: Reservation, b: Reservation) => {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        })
        setReservations(sortedReservations)
      } else {
        console.error("Failed to fetch reservations:", data.error)
      }
    } catch (error) {
      console.error("Error fetching reservations:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateReservationStatus = async (reservationId: string, newStatus: string) => {
    try {
      setUpdating(reservationId)
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userData?.access_token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()

      if (data.success) {
        setReservations((prev) =>
          prev.map((reservation) =>
            reservation.id === reservationId ? { ...reservation, status: newStatus } : reservation,
          ),
        )
      } else {
        console.error("Failed to update reservation:", data.error)
      }
    } catch (error) {
      console.error("Error updating reservation:", error)
    } finally {
      setUpdating(null)
    }
  }

  const assignTableAndConfirm = async (reservation: Reservation, tableNum: string) => {
    try {
      setAssigningTable(true)

      // Update reservation status and table number
      const response = await fetch(`/api/reservations/${reservation.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userData?.access_token}`,
        },
        body: JSON.stringify({
          status: "confirmed",
          table_number: tableNum,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Send confirmation email
        await fetch("/api/send-reservation-confirmation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reservation: {
              ...reservation,
              table_number: tableNum,
              status: "confirmed",
            },
            restaurant_id: userData?.restaurant_id,
          }),
        })

        setReservations((prev) =>
          prev.map((r) => (r.id === reservation.id ? { ...r, status: "confirmed", table_number: tableNum } : r)),
        )

        setShowTableDialog(false)
        setTableNumber("")
        setSelectedReservation(null)
      } else {
        console.error("Failed to update reservation:", data.error)
      }
    } catch (error) {
      console.error("Error updating reservation:", error)
    } finally {
      setAssigningTable(false)
    }
  }

  const handleConfirmReservation = (reservation: Reservation) => {
    setSelectedReservation(reservation)
    setShowTableDialog(true)
  }

  useEffect(() => {
    fetchReservations()
  }, [userData?.restaurant_id])

  const filteredReservations = reservations.filter((reservation) => {
    const matchesSearch =
      reservation.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.customer_email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || reservation.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter])

  // Pagination calculations
  const totalItems = filteredReservations.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedReservations = filteredReservations.slice(startIndex, endIndex)

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  const goToPreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
  }

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reservations</h1>
          <p className="text-gray-600 mt-2">Manage customer reservations for your restaurant</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Reservations</p>
                  <p className="text-2xl font-bold text-gray-900">{reservations.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {reservations.filter((r) => r.status === "pending").length}
                  </p>
                </div>
                <Clock3 className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Confirmed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {reservations.filter((r) => r.status === "confirmed").length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today's Reservations</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {reservations.filter((r) => r.reservation_date === new Date().toISOString().split("T")[0]).length}
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filter Reservations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by customer name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reservations Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>All Reservations</CardTitle>
                <CardDescription>
                  Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems} reservations
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Items per page:</span>
                <Select value={itemsPerPage.toString()} onValueChange={(value) => {
                  setItemsPerPage(Number(value))
                  setCurrentPage(1)
                }}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <div className="text-gray-500">Loading reservations...</div>
              </div>
            ) : paginatedReservations.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Guests</TableHead>
                        <TableHead>Table</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Special Requests</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedReservations.map((reservation) => (
                      <TableRow key={reservation.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{reservation.customer_name}</p>
                            <p className="text-sm text-gray-500">{reservation.customer_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="font-medium">{formatDate(reservation.reservation_date)}</p>
                              <p className="text-sm text-gray-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatTime(reservation.reservation_time)}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4 text-gray-400" />
                            <span>{reservation.number_of_guests}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {reservation.table_number ? (
                            <div className="flex items-center space-x-1">
                              <div className="w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium">
                                {reservation.table_number}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">Not assigned</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center space-x-1 text-sm">
                              <Mail className="h-3 w-3 text-gray-400" />
                              <span className="truncate max-w-32">{reservation.customer_email}</span>
                            </div>
                            {reservation.customer_phone && (
                              <div className="flex items-center space-x-1 text-sm">
                                <Phone className="h-3 w-3 text-gray-400" />
                                <span>{reservation.customer_phone}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {reservation.special_requests ? (
                            <div className="flex items-start space-x-1">
                              <MessageSquare className="h-4 w-4 text-gray-400 mt-0.5" />
                              <p className="text-sm max-w-48 truncate" title={reservation.special_requests}>
                                {reservation.special_requests}
                              </p>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">None</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(reservation.status)} flex items-center space-x-1 w-fit`}>
                            {getStatusIcon(reservation.status)}
                            <span className="capitalize">{reservation.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {reservation.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleConfirmReservation(reservation)}
                                  disabled={updating === reservation.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateReservationStatus(reservation.id, "cancelled")}
                                  disabled={updating === reservation.id}
                                  className="border-red-300 text-red-600 hover:bg-red-50"
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                            {reservation.status === "confirmed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateReservationStatus(reservation.id, "completed")}
                                disabled={updating === reservation.id}
                              >
                                Mark Complete
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    
                    {/* Page numbers */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let page: number
                        if (totalPages <= 5) {
                          page = i + 1
                        } else if (currentPage <= 3) {
                          page = i + 1
                        } else if (currentPage >= totalPages - 2) {
                          page = totalPages - 4 + i
                        } else {
                          page = currentPage - 2 + i
                        }
                        
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => goToPage(page)}
                            className="w-10 h-10 p-0"
                          >
                            {page}
                          </Button>
                        )
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
            ) : (
              <div className="flex items-center justify-center p-8">
                <div className="text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No reservations found</p>
                  <p className="text-sm text-gray-400">Reservations will appear here when customers make bookings</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table Assignment Dialog */}
        <Dialog open={showTableDialog} onOpenChange={setShowTableDialog}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Assign Table Number</DialogTitle>
              <DialogDescription>
                Assign a table number to confirm this reservation. The customer will receive an email with the table
                details.
              </DialogDescription>
            </DialogHeader>
            {selectedReservation && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-600">Customer:</Label>
                    <p className="font-medium">{selectedReservation.customer_name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Guests:</Label>
                    <p className="font-medium">{selectedReservation.number_of_guests}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Date:</Label>
                    <p className="font-medium">{formatDate(selectedReservation.reservation_date)}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Time:</Label>
                    <p className="font-medium">{formatTime(selectedReservation.reservation_time)}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="table-number">Table Number</Label>
                  <Input
                    id="table-number"
                    placeholder="Enter table number (e.g., T1, Table 5, etc.)"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    disabled={assigningTable}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowTableDialog(false)
                  setTableNumber("")
                  setSelectedReservation(null)
                }}
                disabled={assigningTable}
              >
                Cancel
              </Button>
              <Button
                onClick={() => selectedReservation && assignTableAndConfirm(selectedReservation, tableNumber)}
                disabled={!tableNumber.trim() || assigningTable}
                className="bg-green-600 hover:bg-green-700"
              >
                {assigningTable ? "Confirming..." : "Confirm & Send Email"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
