"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useLanguage } from "@/contexts/language-context"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Switch } from "@/components/ui/switch"
import { supabase } from "@/lib/supabase-client"
import { Plus, Edit, Trash2, QrCode, Download, Eye, Users, Loader2, Copy, Check } from "lucide-react"
import QRCode from "qrcode"

interface RestaurantTable {
  id: string
  table_number: string
  table_name: string
  seating_capacity: number
  qr_code_url?: string
  qr_code_data?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export default function TablesPage() {
  const { t } = useLanguage()
  const { userData } = useAuth()
  const [tables, setTables] = useState<RestaurantTable[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTable, setEditingTable] = useState<RestaurantTable | null>(null)
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [tableToDelete, setTableToDelete] = useState<RestaurantTable | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  const [tableForm, setTableForm] = useState({
    table_number: "",
    table_name: "",
    seating_capacity: 4,
    is_active: true,
  })

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchTables()
    }
  }, [userData?.restaurant_id])

  const fetchTables = async () => {
    if (!supabase || !userData?.restaurant_id) return

    const { data, error } = await supabase
      .from("restaurant_tables")
      .select("*")
      .eq("restaurant_id", userData?.restaurant_id)
      .order("table_number")

    if (error) {
      console.error("Error fetching tables:", error)
    } else {
      setTables(data || [])
    }
    setLoading(false)
  }

  const generateQRCode = async (table: RestaurantTable) => {
    // Generate the menu URL that should open when QR is scanned
    const menuUrl = `${window.location.origin}/m/${userData?.restaurant_id}?table=${table.id}`

    try {
      // Generate QR code image as base64
      const qrCodeImageData = await QRCode.toDataURL(menuUrl, {
        width: 512,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })

      // Store both the menu URL and the QR image data
      const { error } = await supabase
        .from("restaurant_tables")
        .update({
          qr_code_url: menuUrl, // This is the menu URL to copy
          qr_code_data: qrCodeImageData, // This is the QR image to display/download
          updated_at: new Date().toISOString(),
        })
        .eq("id", table.id)

      if (error) {
        console.error("Error updating QR code:", error)
      } else {
        fetchTables()
      }
    } catch (error) {
      console.error("Error generating QR code:", error)
    }
  }

  const handleSaveTable = async () => {
    if (!supabase || !userData?.restaurant_id) return

    setIsSubmitting(true)

    const tableData = {
      ...tableForm,
      restaurant_id: userData?.restaurant_id,
    }

    let error
    if (editingTable) {
      const { error: updateError } = await supabase
        .from("restaurant_tables")
        .update(tableData)
        .eq("id", editingTable.id)
      error = updateError
    } else {
      const { error: insertError } = await supabase.from("restaurant_tables").insert([tableData])
      error = insertError
    }

    if (error) {
      console.error("Error saving table:", error)
    } else {
      fetchTables()
      setDialogOpen(false)
      resetForm()
    }

    setIsSubmitting(false)
  }

  const handleDeleteTable = async () => {
    if (!supabase || !tableToDelete) return

    const { error } = await supabase.from("restaurant_tables").delete().eq("id", tableToDelete.id)

    if (error) {
      console.error("Error deleting table:", error)
    } else {
      fetchTables()
    }

    setDeleteDialogOpen(false)
    setTableToDelete(null)
  }

  const resetForm = () => {
    setTableForm({
      table_number: "",
      table_name: "",
      seating_capacity: 4,
      is_active: true,
    })
    setEditingTable(null)
  }

  // Download the QR code image
  const downloadQRCode = (table: RestaurantTable) => {
    if (!table.qr_code_data) return

    try {
      const link = document.createElement("a")
      link.href = table.qr_code_data
      link.download = `table-${table.table_number}-qr.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Error downloading QR code:", error)
    }
  }

  // Copy the menu URL to clipboard
  const copyMenuURL = async (table: RestaurantTable) => {
    if (!table.qr_code_url) return

    try {
      await navigator.clipboard.writeText(table.qr_code_url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy menu URL: ", err)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["restaurant_owner"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["restaurant_owner"]}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">{t("tablesQR")}</h1>
              <p className="text-neutral-600 mt-2">Manage restaurant tables and generate QR codes for digital menus</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary-600 hover:bg-primary-700 text-white" onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Table
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingTable ? "Edit Table" : "Add New Table"}</DialogTitle>
                  <DialogDescription>Create or edit a restaurant table for QR code generation.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="table_number">Table Number</Label>
                      <Input
                        id="table_number"
                        value={tableForm.table_number}
                        onChange={(e) => setTableForm({ ...tableForm, table_number: e.target.value })}
                        placeholder="1, 2, A1, etc."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="table_name">Table Name</Label>
                      <Input
                        id="table_name"
                        value={tableForm.table_name}
                        onChange={(e) => setTableForm({ ...tableForm, table_name: e.target.value })}
                        placeholder="Table 1, Window Table, etc."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seating_capacity">Seating Capacity</Label>
                    <Input
                      id="seating_capacity"
                      type="number"
                      min="1"
                      max="20"
                      value={tableForm.seating_capacity}
                      onChange={(e) =>
                        setTableForm({ ...tableForm, seating_capacity: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={tableForm.is_active}
                      onCheckedChange={(checked) => setTableForm({ ...tableForm, is_active: checked })}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveTable}
                    disabled={isSubmitting}
                    className="bg-primary-600 hover:bg-primary-700 text-white"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {editingTable ? "Updating..." : "Creating..."}
                      </>
                    ) : editingTable ? (
                      "Update Table"
                    ) : (
                      "Create Table"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Tables Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-neutral-900">{tables.length}</div>
                  <div className="text-sm text-neutral-500">Total Tables</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success-600">{tables.filter((t) => t.is_active).length}</div>
                  <div className="text-sm text-neutral-500">Active Tables</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {tables.filter((t) => t.qr_code_data).length}
                  </div>
                  <div className="text-sm text-neutral-500">With QR Codes</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-info-600">
                    {tables.reduce((sum, t) => sum + t.seating_capacity, 0)}
                  </div>
                  <div className="text-sm text-neutral-500">Total Capacity</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tables List */}
          <Card>
            <CardHeader>
              <CardTitle>Restaurant Tables ({tables.length})</CardTitle>
              <CardDescription>Manage your restaurant tables and QR codes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Table</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>QR Code</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tables.map((table) => (
                    <TableRow key={table.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{table.table_name}</div>
                          <div className="text-sm text-neutral-500">#{table.table_number}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4 text-neutral-400" />
                          <span>{table.seating_capacity}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {table.is_active ? (
                          <Badge className="bg-success-100 text-success-800">Active</Badge>
                        ) : (
                          <Badge className="bg-neutral-100 text-neutral-800">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {table.qr_code_data ? (
                          <div className="flex items-center space-x-2">
                            <Badge className="bg-primary-100 text-primary-800">Generated</Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedTable(table)
                                setQrDialogOpen(true)
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => downloadQRCode(table)}>
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => generateQRCode(table)}>
                            <QrCode className="w-4 h-4 mr-2" />
                            Generate
                          </Button>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingTable(table)
                              setTableForm({
                                table_number: table.table_number,
                                table_name: table.table_name,
                                seating_capacity: table.seating_capacity,
                                is_active: table.is_active,
                              })
                              setDialogOpen(true)
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setTableToDelete(table)
                              setDeleteDialogOpen(true)
                            }}
                            className="text-error-600 hover:text-error-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {tables.length === 0 && (
                <div className="text-center py-8">
                  <QrCode className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
                  <p className="text-neutral-500">No tables found</p>
                  <p className="text-sm text-neutral-400">Create your first table to get started with QR codes</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* QR Code Preview Dialog */}
          <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>QR Code for {selectedTable?.table_name}</DialogTitle>
                <DialogDescription>Customers can scan this QR code to view the digital menu</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-64 h-64 bg-white border rounded-lg p-4 flex items-center justify-center">
                    {selectedTable?.qr_code_data ? (
                      <img
                        src={selectedTable.qr_code_data || "/placeholder.svg"}
                        alt={`QR Code for ${selectedTable.table_name}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-center">
                        <QrCode className="w-16 h-16 text-neutral-400 mx-auto mb-2" />
                        <p className="text-sm text-neutral-500">No QR Code</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={() => selectedTable && copyMenuURL(selectedTable)}
                    className="w-full"
                    disabled={!selectedTable?.qr_code_url}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Menu URL
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setQrDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => selectedTable && downloadQRCode(selectedTable)}>
                  <Download className="w-4 h-4 mr-2" />
                  Download QR Code
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Table</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{tableToDelete?.table_name}"? This action cannot be undone and will
                  remove the associated QR code.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTable} className="bg-red-600 hover:bg-red-700">
                  Delete Table
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
