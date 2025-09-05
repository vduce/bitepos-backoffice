"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useLanguage } from "@/contexts/language-context"
import { useAuth } from "@/contexts/auth-context" // Updated import path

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { supabase } from "@/lib/supabase-client"
import {
  Plus,
  Edit,
  Trash2,
  Users,
  ChefHat,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Loader2,
  Eye,
  EyeOff,
  Utensils,
} from "lucide-react"

interface StaffMember {
  id: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  role: string
  is_active: boolean
  email_verified: boolean
  last_login?: string
  last_login_at?: string
  created_at: string
  updated_at: string
}

export default function StaffPage() {
  const { t } = useLanguage()
  const { userData } = useAuth()
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [staffToDelete, setStaffToDelete] = useState<StaffMember | null>(null)
  const [error, setError] = useState("")
  const [staffForm, setStaffForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    password: "",
    role: "waiter",
    is_active: true,
  })

  const roleOptions = [
    { value: "waiter", label: "Waiter", icon: Users },
    { value: "chef", label: "Chef", icon: ChefHat },
  ]

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchStaff()
    }
  }, [userData?.restaurant_id])

  const fetchStaff = async () => {
    if (!supabase || !userData?.restaurant_id) return

    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("restaurant_id", userData?.restaurant_id)
        .neq("role", "restaurant_owner")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching staff:", error)
        setError("Failed to load staff members")
      } else {
        setStaff(data || [])
      }
    } catch (err) {
      console.error("Error in fetchStaff:", err)
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const validateForm = () => {
    if (!staffForm.email.trim()) return "Email is required"
    if (!staffForm.first_name.trim()) return "First name is required"
    if (!staffForm.last_name.trim()) return "Last name is required"
    if (!staffForm.phone.trim()) return "Phone number is required"
    if (!editingStaff && !staffForm.password.trim()) return "Password is required"
    if (!staffForm.role) return "Role is required"

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(staffForm.email)) return "Please enter a valid email address"

    // Password validation (only for new staff)
    if (!editingStaff && staffForm.password.length < 6) return "Password must be at least 6 characters"

    return null
  }

  const handleSaveStaff = async () => {
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    if (!supabase || !userData?.restaurant_id) return

    setSaving(true)
    setError("")

    try {
      if (editingStaff) {
        // Update existing staff
        const updateData: any = {
          email: staffForm.email.trim(),
          first_name: staffForm.first_name.trim(),
          last_name: staffForm.last_name.trim(),
          phone: staffForm.phone.trim(),
          role: staffForm.role,
          is_active: staffForm.is_active,
          updated_at: new Date().toISOString(),
        }

        // Only update password if provided
        if (staffForm.password.trim()) {
          // Hash the password using the database function
          const { data: hashedPassword, error: hashError } = await supabase.rpc("hash_password", {
            password: staffForm.password,
          })

          if (hashError) throw hashError
          updateData.password_hash = hashedPassword
        }

        const { error: updateError } = await supabase
          .from("users")
          .update(updateData)
          .eq("id", editingStaff.id)
          .eq("restaurant_id", userData?.restaurant_id)

        if (updateError) {
          console.error("Error updating staff:", updateError)
          setError("Failed to update staff member")
          return
        }
      } else {
        // Create new staff member
        const newStaffId = crypto.randomUUID()

        // Hash the password using the database function
        const { data: hashedPassword, error: hashError } = await supabase.rpc("hash_password", {
          password: staffForm.password,
        })

        if (hashError) throw hashError

        const staffData = {
          id: newStaffId,
          restaurant_id: userData?.restaurant_id,
          email: staffForm.email.trim(),
          first_name: staffForm.first_name.trim(),
          last_name: staffForm.last_name.trim(),
          phone: staffForm.phone.trim(),
          role: staffForm.role,
          is_active: staffForm.is_active,
          email_verified: false,
          password_hash: hashedPassword,
          setup_completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }

        const { error: insertError } = await supabase.from("users").insert([staffData])

        if (insertError) {
          console.error("Error creating staff:", insertError)
          if (insertError.code === "23505") {
            setError("A user with this email already exists")
          } else {
            setError("Failed to create staff member")
          }
          return
        }
      }

      await fetchStaff()
      setDialogOpen(false)
      resetForm()
    } catch (err) {
      console.error("Error saving staff member:", err)
      setError("An unexpected error occurred")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteStaff = async () => {
    if (!supabase || !staffToDelete) return

    try {
      const { error } = await supabase
        .from("users")
        .delete()
        .eq("id", staffToDelete.id)
        .eq("restaurant_id", userData?.restaurant_id)

      if (error) {
        console.error("Error deleting staff member:", error)
        setError("Failed to delete staff member")
      } else {
        await fetchStaff()
        setDeleteDialogOpen(false)
        setStaffToDelete(null)
      }
    } catch (err) {
      console.error("Error in handleDeleteStaff:", err)
      setError("An unexpected error occurred")
    }
  }

  const toggleStaffStatus = async (id: string, currentStatus: boolean) => {
    if (!supabase || !userData?.restaurant_id) return

    try {
      const { error } = await supabase
        .from("users")
        .update({
          is_active: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("restaurant_id", userData?.restaurant_id)

      if (error) {
        console.error("Error updating staff status:", error)
        setError("Failed to update staff status")
      } else {
        await fetchStaff()
      }
    } catch (err) {
      console.error("Error in toggleStaffStatus:", err)
      setError("An unexpected error occurred")
    }
  }

  const resetForm = () => {
    setStaffForm({
      email: "",
      first_name: "",
      last_name: "",
      phone: "",
      password: "",
      role: "waiter",
      is_active: true,
    })
    setEditingStaff(null)
    setError("")
    setShowPassword(false)
  }

  const openEditDialog = (member: StaffMember) => {
    setEditingStaff(member)
    setStaffForm({
      email: member.email,
      first_name: member.first_name || "",
      last_name: member.last_name || "",
      phone: member.phone || "",
      password: "", // Don't pre-fill password for security
      role: member.role,
      is_active: member.is_active,
    })
    setError("")
    setDialogOpen(true)
  }

  const openDeleteDialog = (member: StaffMember) => {
    setStaffToDelete(member)
    setDeleteDialogOpen(true)
  }

  const getRoleBadge = (role: string) => {
    const roleConfig = roleOptions.find((r) => r.value === role)
    const Icon = roleConfig?.icon || Users

    return (
      <Badge variant="outline" className="flex items-center space-x-1">
        <Icon className="w-3 h-3" />
        <span className="capitalize">{roleConfig?.label || role}</span>
      </Badge>
    )
  }

  const staffStats = {
    total: staff.length,
    active: staff.filter((s) => s.is_active).length,
    waiters: staff.filter((s) => s.role === "waiter").length,
    chefs: staff.filter((s) => s.role === "chef").length,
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
              <h1 className="text-3xl font-bold text-neutral-900">{t("staff")}</h1>
              <p className="text-neutral-600 mt-2">Manage restaurant staff members and their roles</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary-500 to-primary-600" onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Staff Member
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingStaff ? "Edit Staff Member" : "Add New Staff Member"}</DialogTitle>
                  <DialogDescription>
                    {editingStaff
                      ? "Update staff member information"
                      : "Create a new staff member account for your restaurant"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name">First Name *</Label>
                      <Input
                        id="first_name"
                        value={staffForm.first_name}
                        onChange={(e) => setStaffForm({ ...staffForm, first_name: e.target.value })}
                        placeholder="John"
                        disabled={saving}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name">Last Name *</Label>
                      <Input
                        id="last_name"
                        value={staffForm.last_name}
                        onChange={(e) => setStaffForm({ ...staffForm, last_name: e.target.value })}
                        placeholder="Doe"
                        disabled={saving}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                      placeholder="john.doe@example.com"
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={staffForm.phone}
                      onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password {editingStaff ? "(leave blank to keep current)" : "*"}</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={staffForm.password}
                        onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                        placeholder={editingStaff ? "Enter new password" : "Enter password"}
                        disabled={saving}
                        required={!editingStaff}
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={saving}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role *</Label>
                    <Select
                      value={staffForm.role}
                      onValueChange={(value) => setStaffForm({ ...staffForm, role: value })}
                      disabled={saving}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((role) => (
                          <SelectItem key={role.value} value={role.value}>
                            <div className="flex items-center space-x-2">
                              <role.icon className="w-4 h-4" />
                              <span>{role.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={staffForm.is_active}
                      onCheckedChange={(checked) => setStaffForm({ ...staffForm, is_active: checked })}
                      disabled={saving}
                    />
                    <Label htmlFor="is_active">Active (can login)</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveStaff}
                    disabled={saving}
                    className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
                  >
                    {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {editingStaff ? "Update" : "Create"} Staff Member
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Staff Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-neutral-900">{staffStats.total}</div>
                  <div className="text-sm text-neutral-500">Total Staff</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success-600">{staffStats.active}</div>
                  <div className="text-sm text-neutral-500">Active</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">{staffStats.waiters}</div>
                  <div className="text-sm text-neutral-500">Waiters</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-warning-600">{staffStats.chefs}</div>
                  <div className="text-sm text-neutral-500">Chefs</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Staff List */}
          <Card>
            <CardHeader>
              <CardTitle>Staff Members ({staff.length})</CardTitle>
              <CardDescription>Manage your restaurant staff and their permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staff.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-800 rounded-lg flex items-center justify-center">
                            <Utensils className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="font-medium">
                              {member.first_name && member.last_name
                                ? `${member.first_name} ${member.last_name}`
                                : member.email}
                            </div>
                            <div className="text-sm text-neutral-500">{member.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(member.role)}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1 text-sm">
                            <Mail className="w-3 h-3 text-neutral-400" />
                            <span className="truncate max-w-xs">{member.email}</span>
                          </div>
                          {member.phone && (
                            <div className="flex items-center space-x-1 text-sm">
                              <Phone className="w-3 h-3 text-neutral-400" />
                              <span>{member.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {member.is_active ? (
                            <Badge className="bg-success-100 text-success-800 flex items-center space-x-1">
                              <UserCheck className="w-3 h-3" />
                              <span>Active</span>
                            </Badge>
                          ) : (
                            <Badge className="bg-error-100 text-error-800 flex items-center space-x-1">
                              <UserX className="w-3 h-3" />
                              <span>Inactive</span>
                            </Badge>
                          )}
                          {!member.email_verified && (
                            <Badge variant="outline" className="text-xs">
                              Unverified
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {member.last_login_at || member.last_login ? (
                          <div className="text-sm">
                            {new Date(member.last_login_at || member.last_login!).toLocaleDateString()}
                          </div>
                        ) : (
                          <span className="text-sm text-neutral-400">Never</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStaffStatus(member.id, member.is_active)}
                            title={member.is_active ? "Deactivate staff member" : "Activate staff member"}
                          >
                            {member.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(member)}
                            title="Edit staff member"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDeleteDialog(member)}
                            className="text-error-600 hover:text-error-700"
                            title="Delete staff member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {staff.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
                  <p className="text-neutral-500">No staff members found</p>
                  <p className="text-sm text-neutral-400">Add your first staff member to get started</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Staff Member</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete{" "}
                  <span className="font-semibold">
                    {staffToDelete?.first_name && staffToDelete?.last_name
                      ? `${staffToDelete.first_name} ${staffToDelete.last_name}`
                      : staffToDelete?.email}
                  </span>
                  ? This action cannot be undone and will permanently remove their access to the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteStaff}
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                >
                  Delete Staff Member
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
