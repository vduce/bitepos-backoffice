"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Trash2, Edit, Plus, Search, Filter, Calendar, User, Eye, FileText } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useAuth } from "@/contexts/auth-context"
import { supabase } from "@/lib/supabase-client"
import { toast } from "sonner"
import Image from "next/image"

interface Blog {
  id: string
  title: string
  content: string
  excerpt: string
  featured_image_url?: string
  status: "draft" | "published"
  is_featured: boolean
  author_name: string
  published_at?: string
  created_at: string
  updated_at: string
  restaurant_id: string
  slug: string
  reading_time: number
  tags: string[]
}

interface FormData {
  title: string
  content: string
  excerpt: string
  featured_image_url: string
  status: "draft" | "published"
  is_featured: boolean
  author_name: string
}

// Memoized BlogForm component to prevent cursor issues
const BlogForm = React.memo(
  ({
    formData,
    onFormDataChange,
    onSubmit,
    onImageUpload,
    imageUploading,
    isEdit = false,
  }: {
    formData: FormData
    onFormDataChange: (field: keyof FormData, value: string | boolean) => void
    onSubmit: (e: React.FormEvent) => void
    onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
    imageUploading: boolean
    isEdit?: boolean
  }) => {
    // Stable event handlers to prevent re-renders
    const handleTitleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onFormDataChange("title", e.target.value)
      },
      [onFormDataChange],
    )

    const handleExcerptChange = useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onFormDataChange("excerpt", e.target.value)
      },
      [onFormDataChange],
    )

    const handleContentChange = useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onFormDataChange("content", e.target.value)
      },
      [onFormDataChange],
    )

    const handleAuthorChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onFormDataChange("author_name", e.target.value)
      },
      [onFormDataChange],
    )

    const handleStatusChange = useCallback(
      (value: "draft" | "published") => {
        onFormDataChange("status", value)
      },
      [onFormDataChange],
    )

    const handleFeaturedChange = useCallback(
      (checked: boolean) => {
        onFormDataChange("is_featured", checked)
      },
      [onFormDataChange],
    )

    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-title" : "create-title"}>Title</Label>
          <Input
            id={isEdit ? "edit-title" : "create-title"}
            value={formData.title}
            onChange={handleTitleChange}
            placeholder="Enter blog title"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-excerpt" : "create-excerpt"}>Excerpt</Label>
          <Textarea
            id={isEdit ? "edit-excerpt" : "create-excerpt"}
            value={formData.excerpt}
            onChange={handleExcerptChange}
            placeholder="Brief description of the blog post"
            rows={2}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-content" : "create-content"}>Content</Label>
          <Textarea
            id={isEdit ? "edit-content" : "create-content"}
            value={formData.content}
            onChange={handleContentChange}
            placeholder="Write your blog content here..."
            rows={8}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-author" : "create-author"}>Author Name</Label>
          <Input
            id={isEdit ? "edit-author" : "create-author"}
            value={formData.author_name}
            onChange={handleAuthorChange}
            placeholder="Author name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-image" : "create-image"}>Featured Image</Label>
          <Input
            id={isEdit ? "edit-image" : "create-image"}
            type="file"
            accept="image/*"
            onChange={onImageUpload}
            disabled={imageUploading}
          />
          {imageUploading && <p className="text-sm text-gray-500">Uploading image...</p>}
          {formData.featured_image_url && (
            <div className="mt-2">
              <Image
                src={formData.featured_image_url || "/placeholder.svg"}
                alt="Featured image preview"
                width={200}
                height={120}
                className="rounded-md object-cover"
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={isEdit ? "edit-status" : "create-status"}>Status</Label>
          <Select value={formData.status} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id={isEdit ? "edit-featured" : "create-featured"}
            checked={formData.is_featured}
            onCheckedChange={handleFeaturedChange}
          />
          <Label htmlFor={isEdit ? "edit-featured" : "create-featured"}>Featured Post</Label>
        </div>

        <div className="flex justify-end space-x-2">
          <Button type="submit">{isEdit ? "Update" : "Create"} Blog Post</Button>
        </div>
      </form>
    )
  },
)

BlogForm.displayName = "BlogForm"

export default function BlogManagement() {
  const { userData } = useAuth()
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [imageUploading, setImageUploading] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    title: "",
    content: "",
    excerpt: "",
    featured_image_url: "",
    status: "draft",
    is_featured: false,
    author_name: "",
  })

  // Stable form data change handler
  const handleFormDataChange = useCallback((field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }, [])

  const resetForm = useCallback(() => {
    setFormData({
      title: "",
      content: "",
      excerpt: "",
      featured_image_url: "",
      status: "draft",
      is_featured: false,
      author_name: "",
    })
  }, [])

  const fetchBlogs = useCallback(async () => {
    if (!userData?.restaurant_id) return

    try {
      setLoading(true)
      
      // Get the access token from Supabase
      if (!supabase) {
        toast.error("Supabase client not available")
        return
      }
      
      const { data: { session } } = await supabase.auth.getSession()
      const accessToken = session?.access_token
      
      if (!accessToken) {
        toast.error("Authentication required")
        return
      }
      
      const response = await fetch(`/api/blogs?restaurant_id=${userData.restaurant_id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        setBlogs(data.blogs || [])
      } else {
        const errorData = await response.text()
        console.error("API Error:", errorData)
        toast.error("Failed to fetch blogs")
      }
    } catch (error) {
      console.error("Error fetching blogs:", error)
      toast.error("Failed to fetch blogs")
    } finally {
      setLoading(false)
    }
  }, [userData?.restaurant_id])

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      try {
        setImageUploading(true)
        const uploadFormData = new FormData()
        uploadFormData.append("file", file)

        const response = await fetch("/api/upload-blog-image", {
          method: "POST",
          body: uploadFormData,
        })

        if (response.ok) {
          const data = await response.json()
          handleFormDataChange("featured_image_url", data.url)
          toast.success("Image uploaded successfully")
        } else {
          toast.error("Failed to upload image")
        }
      } catch (error) {
        console.error("Error uploading image:", error)
        toast.error("Error uploading image")
      } finally {
        setImageUploading(false)
      }
    },
    [handleFormDataChange],
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!userData?.restaurant_id) {
        toast.error("Restaurant not found")
        return
      }

      try {
        // Get the access token from Supabase
        if (!supabase) {
          toast.error("Supabase client not available")
          return
        }
        
        const { data: { session } } = await supabase.auth.getSession()
        const accessToken = session?.access_token
        
        if (!accessToken) {
          toast.error("Authentication required")
          return
        }

        const url = editingBlog ? `/api/blogs/${editingBlog.id}` : "/api/blogs"
        const method = editingBlog ? "PUT" : "POST"

        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            ...formData,
            restaurant_id: userData.restaurant_id,
          }),
        })

        if (response.ok) {
          toast.success(editingBlog ? "Blog updated successfully" : "Blog created successfully")
          await fetchBlogs()
          resetForm()
          setIsCreateDialogOpen(false)
          setIsEditDialogOpen(false)
          setEditingBlog(null)
        } else {
          const data = await response.json()
          toast.error(data.error || "Failed to save blog post")
        }
      } catch (error) {
        console.error("Error saving blog:", error)
        toast.error("Error saving blog post")
      }
    },
    [editingBlog, userData?.restaurant_id, formData, fetchBlogs, resetForm],
  )

  const handleEdit = useCallback((blog: Blog) => {
    setEditingBlog(blog)
    setFormData({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      featured_image_url: blog.featured_image_url || "",
      status: blog.status,
      is_featured: blog.is_featured,
      author_name: blog.author_name,
    })
    setIsEditDialogOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (blogId: string) => {
      if (!confirm("Are you sure you want to delete this blog post?")) return

      try {
        // Get the access token from Supabase
        if (!supabase) {
          toast.error("Supabase client not available")
          return
        }
        
        const { data: { session } } = await supabase.auth.getSession()
        const accessToken = session?.access_token
        
        if (!accessToken) {
          toast.error("Authentication required")
          return
        }

        const response = await fetch(`/api/blogs/${blogId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${accessToken}`,
          },
        })

        if (response.ok) {
          toast.success("Blog deleted successfully")
          await fetchBlogs()
        } else {
          toast.error("Failed to delete blog post")
        }
      } catch (error) {
        console.error("Error deleting blog:", error)
        toast.error("Error deleting blog post")
      }
    },
    [fetchBlogs],
  )

  const handleCreateClick = useCallback(() => {
    resetForm()
    setEditingBlog(null)
    setIsCreateDialogOpen(true)
  }, [resetForm])

  const handleCloseCreateDialog = useCallback(() => {
    setIsCreateDialogOpen(false)
    resetForm()
  }, [resetForm])

  const handleCloseEditDialog = useCallback(() => {
    setIsEditDialogOpen(false)
    setEditingBlog(null)
    resetForm()
  }, [resetForm])

  // Memoized form props to prevent unnecessary re-renders
  const createFormProps = useMemo(
    () => ({
      formData,
      onFormDataChange: handleFormDataChange,
      onSubmit: handleSubmit,
      onImageUpload: handleImageUpload,
      imageUploading,
      isEdit: false,
    }),
    [formData, handleFormDataChange, handleSubmit, handleImageUpload, imageUploading],
  )

  const editFormProps = useMemo(
    () => ({
      formData,
      onFormDataChange: handleFormDataChange,
      onSubmit: handleSubmit,
      onImageUpload: handleImageUpload,
      imageUploading,
      isEdit: true,
    }),
    [formData, handleFormDataChange, handleSubmit, handleImageUpload, imageUploading],
  )

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchBlogs()
    }
  }, [userData?.restaurant_id, fetchBlogs])

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || blog.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Blog Management</h1>
            <p className="text-muted-foreground">Create and manage your restaurant's blog posts</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={handleCreateClick}
                className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Blog Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Blog Post</DialogTitle>
                <DialogDescription>Create a new blog post for your restaurant</DialogDescription>
              </DialogHeader>
              <BlogForm {...createFormProps} />
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={handleCloseCreateDialog}>
                  Cancel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search blog posts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="flex justify-between">
                    <div className="h-6 w-16 bg-gray-200 rounded"></div>
                    <div className="flex gap-2">
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBlogs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No blog posts found</h3>
              <p className="text-muted-foreground text-center mb-4">
                {searchTerm || statusFilter !== "all"
                  ? "No blog posts match your current filters."
                  : "Get started by creating your first blog post."}
              </p>
              {!searchTerm && statusFilter === "all" && (
                <Button
                  onClick={handleCreateClick}
                  className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Blog Post
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog) => (
              <Card key={blog.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {blog.featured_image_url && (
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={blog.featured_image_url || "/placeholder.svg"}
                      alt={blog.title}
                      fill
                      className="object-cover"
                    />
                    {blog.is_featured && (
                      <Badge className="absolute top-2 left-2 bg-gradient-to-r from-yellow-500 to-orange-500">
                        Featured
                      </Badge>
                    )}
                  </div>
                )}
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={blog.status === "published" ? "default" : "secondary"}>{blog.status}</Badge>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(blog.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    <h3 className="font-semibold line-clamp-2 hover:text-primary cursor-pointer">{blog.title}</h3>

                    <p className="text-sm text-muted-foreground line-clamp-2">{blog.excerpt}</p>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-3 w-3" />
                      {blog.author_name}
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Eye className="h-3 w-3" />
                      <span>View Post</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEdit(blog)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(blog.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Blog Post</DialogTitle>
              <DialogDescription>Update your blog post details</DialogDescription>
            </DialogHeader>
            <BlogForm {...editFormProps} />
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseEditDialog}>
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
