"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit, Trash2, Eye, EyeOff, ImageIcon } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { DashboardLayout } from "@/components/dashboard-layout"

interface GalleryCategory {
  id: string
  name: string
  name_de?: string
  description?: string
  description_de?: string
  is_active: boolean
  display_order: number
}

interface GalleryImage {
  id: string
  title: string
  title_de?: string
  description?: string
  description_de?: string
  image_url: string
  alt_text: string
  alt_text_de?: string
  category_id: string
  display_order: number
  is_active: boolean
  gallery_categories: {
    id: string
    name: string
    name_de?: string
  }
}

export default function GalleryManagementPage() {
  const { userData, restaurant } = useAuth()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [categories, setCategories] = useState<GalleryCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isAddImageOpen, setIsAddImageOpen] = useState(false)
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null)
  const [editingCategory, setEditingCategory] = useState<GalleryCategory | null>(null)

  // Form states
  const [imageForm, setImageForm] = useState({
    title: "",
    titleDe: "",
    description: "",
    descriptionDe: "",
    altText: "",
    altTextDe: "",
    categoryId: "",
    displayOrder: 0,
  })

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    nameDe: "",
    description: "",
    descriptionDe: "",
    displayOrder: 0,
  })

  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Fetch data
  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchGalleryData()
    } else {
      setLoading(false)
    }
  }, [userData?.restaurant_id])

  const fetchGalleryData = async () => {
    if (!userData?.restaurant_id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      // Fetch images
      const imagesResponse = await fetch(`/api/gallery-images?restaurantId=${userData.restaurant_id}`)
      if (imagesResponse.ok) {
        const imagesData = await imagesResponse.json()
        setImages(imagesData.images || [])
      } else {
        setImages([])
      }

      // Fetch categories
      const categoriesResponse = await fetch("/api/gallery-categories")
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json()
        setCategories(categoriesData.categories || [])
      } else {
        setCategories([])
      }
    } catch (error) {
      console.error("Error fetching gallery data:", error)
      setImages([])
      setCategories([])
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("restaurantId", userData?.restaurant_id || "")

    const response = await fetch("/api/upload-gallery-image", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to upload image")
    }

    const data = await response.json()
    return data.imageUrl
  }

  const handleAddImage = async () => {
    if (!selectedFile || !userData?.restaurant_id) return

    try {
      setUploading(true)

      // Upload image first
      const imageUrl = await uploadImage(selectedFile)

      // Create gallery image record
      const response = await fetch("/api/gallery-images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          restaurantId: userData.restaurant_id,
          categoryId: imageForm.categoryId,
          title: imageForm.title,
          titleDe: imageForm.titleDe,
          description: imageForm.description,
          descriptionDe: imageForm.descriptionDe,
          imageUrl,
          altText: imageForm.altText || imageForm.title,
          altTextDe: imageForm.altTextDe || imageForm.titleDe,
          displayOrder: imageForm.displayOrder,
        }),
      })

      if (response.ok) {
        await fetchGalleryData()
        setIsAddImageOpen(false)
        resetImageForm()
      }
    } catch (error) {
      console.error("Error adding image:", error)
    } finally {
      setUploading(false)
    }
  }

  const handleUpdateImage = async () => {
    if (!editingImage || !userData?.restaurant_id) return

    try {
      setUploading(true)

      let imageUrl = editingImage.image_url

      // Upload new image if selected
      if (selectedFile) {
        imageUrl = await uploadImage(selectedFile)
      }

      // Update gallery image record
      const response = await fetch(`/api/gallery-images/${editingImage.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          categoryId: imageForm.categoryId,
          title: imageForm.title,
          titleDe: imageForm.titleDe,
          description: imageForm.description,
          descriptionDe: imageForm.descriptionDe,
          imageUrl,
          altText: imageForm.altText || imageForm.title,
          altTextDe: imageForm.altTextDe || imageForm.titleDe,
          displayOrder: imageForm.displayOrder,
        }),
      })

      if (response.ok) {
        await fetchGalleryData()
        setIsAddImageOpen(false)
        resetImageForm()
      }
    } catch (error) {
      console.error("Error updating image:", error)
    } finally {
      setUploading(false)
    }
  }

  const handleAddCategory = async () => {
    try {
      const response = await fetch("/api/gallery-categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: categoryForm.name,
          nameDe: categoryForm.nameDe,
          description: categoryForm.description,
          descriptionDe: categoryForm.descriptionDe,
          displayOrder: categoryForm.displayOrder,
        }),
      })

      if (response.ok) {
        await fetchGalleryData()
        setIsAddCategoryOpen(false)
        resetCategoryForm()
      }
    } catch (error) {
      console.error("Error adding category:", error)
    }
  }

  const handleUpdateCategory = async () => {
    if (!editingCategory) return

    try {
      const response = await fetch(`/api/gallery-categories/${editingCategory.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: categoryForm.name,
          nameDe: categoryForm.nameDe,
          description: categoryForm.description,
          descriptionDe: categoryForm.descriptionDe,
          displayOrder: categoryForm.displayOrder,
        }),
      })

      if (response.ok) {
        await fetchGalleryData()
        setIsAddCategoryOpen(false)
        resetCategoryForm()
      }
    } catch (error) {
      console.error("Error updating category:", error)
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      const response = await fetch(`/api/gallery-images/${imageId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchGalleryData()
      }
    } catch (error) {
      console.error("Error deleting image:", error)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return

    try {
      const response = await fetch(`/api/gallery-categories/${categoryId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchGalleryData()
      }
    } catch (error) {
      console.error("Error deleting category:", error)
    }
  }

  const handleToggleImageVisibility = async (imageId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/gallery-images/${imageId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_active: !isActive }),
      })

      if (response.ok) {
        await fetchGalleryData()
      }
    } catch (error) {
      console.error("Error updating image visibility:", error)
    }
  }

  const handleToggleCategoryVisibility = async (categoryId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/gallery-categories/${categoryId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_active: !isActive }),
      })

      if (response.ok) {
        await fetchGalleryData()
      }
    } catch (error) {
      console.error("Error updating category visibility:", error)
    }
  }

  const resetImageForm = () => {
    setImageForm({
      title: "",
      titleDe: "",
      description: "",
      descriptionDe: "",
      altText: "",
      altTextDe: "",
      categoryId: "",
      displayOrder: 0,
    })
    setSelectedFile(null)
    setEditingImage(null)
  }

  const resetCategoryForm = () => {
    setCategoryForm({
      name: "",
      nameDe: "",
      description: "",
      descriptionDe: "",
      displayOrder: 0,
    })
    setEditingCategory(null)
  }

  const filteredImages =
    selectedCategory === "all" ? images : images.filter((img) => img.category_id === selectedCategory)

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gallery Management</h1>
            <p className="text-gray-600">Manage your restaurant's photo gallery and categories</p>
          </div>
        </div>

        {/* Tabs for Categories and Images */}
        <Tabs defaultValue="images" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="images">Images ({images.length})</TabsTrigger>
            <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
          </TabsList>

          {/* Images Tab */}
          <TabsContent value="images" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                >
                  All Images ({images.length})
                </Button>
                {categories.map((category) => {
                  const count = images.filter((img) => img.category_id === category.id).length
                  return (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      {category.name} ({count})
                    </Button>
                  )
                })}
              </div>

              <Dialog open={isAddImageOpen} onOpenChange={setIsAddImageOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Image
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingImage ? "Edit Image" : "Add New Image"}</DialogTitle>
                    <DialogDescription>
                      {editingImage ? "Update the image details" : "Upload a new image to your gallery"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="imageFile">Image File</Label>
                      <Input
                        id="imageFile"
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        required={!editingImage}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="imageTitle">Title (English)</Label>
                        <Input
                          id="imageTitle"
                          value={imageForm.title}
                          onChange={(e) => setImageForm({ ...imageForm, title: e.target.value })}
                          placeholder="Image title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="imageTitleDe">Title (German)</Label>
                        <Input
                          id="imageTitleDe"
                          value={imageForm.titleDe}
                          onChange={(e) => setImageForm({ ...imageForm, titleDe: e.target.value })}
                          placeholder="German title"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="imageCategory">Category</Label>
                      <Select
                        value={imageForm.categoryId}
                        onValueChange={(value) => setImageForm({ ...imageForm, categoryId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="imageDescription">Description (English)</Label>
                        <Textarea
                          id="imageDescription"
                          value={imageForm.description}
                          onChange={(e) => setImageForm({ ...imageForm, description: e.target.value })}
                          placeholder="Optional description"
                        />
                      </div>
                      <div>
                        <Label htmlFor="imageDescriptionDe">Description (German)</Label>
                        <Textarea
                          id="imageDescriptionDe"
                          value={imageForm.descriptionDe}
                          onChange={(e) => setImageForm({ ...imageForm, descriptionDe: e.target.value })}
                          placeholder="German description"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="imageAltText">Alt Text (English)</Label>
                        <Input
                          id="imageAltText"
                          value={imageForm.altText}
                          onChange={(e) => setImageForm({ ...imageForm, altText: e.target.value })}
                          placeholder="Alt text for accessibility"
                        />
                      </div>
                      <div>
                        <Label htmlFor="imageAltTextDe">Alt Text (German)</Label>
                        <Input
                          id="imageAltTextDe"
                          value={imageForm.altTextDe}
                          onChange={(e) => setImageForm({ ...imageForm, altTextDe: e.target.value })}
                          placeholder="German alt text"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="imageDisplayOrder">Display Order</Label>
                      <Input
                        id="imageDisplayOrder"
                        type="number"
                        value={imageForm.displayOrder}
                        onChange={(e) => setImageForm({ ...imageForm, displayOrder: Number.parseInt(e.target.value) })}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddImageOpen(false)
                        resetImageForm()
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={editingImage ? handleUpdateImage : handleAddImage}
                      disabled={uploading || (!selectedFile && !editingImage)}
                    >
                      {uploading ? "Uploading..." : editingImage ? "Update Image" : "Add Image"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Images Grid */}
            {filteredImages.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Images Found</h3>
                  <p className="text-gray-600 text-center mb-4">
                    {selectedCategory === "all"
                      ? "You haven't uploaded any images yet. Start by adding your first image."
                      : "No images found in this category. Try selecting a different category or add new images."}
                  </p>
                  <Button onClick={() => setIsAddImageOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Image
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredImages.map((image) => (
                  <Card key={image.id} className="overflow-hidden">
                    <div className="relative aspect-square">
                      <img
                        src={image.image_url || "/placeholder.svg"}
                        alt={image.alt_text}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleToggleImageVisibility(image.id, image.is_active)}
                        >
                          {image.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setEditingImage(image)
                            setImageForm({
                              title: image.title,
                              titleDe: image.title_de || "",
                              description: image.description || "",
                              descriptionDe: image.description_de || "",
                              altText: image.alt_text,
                              altTextDe: image.alt_text_de || "",
                              categoryId: image.category_id,
                              displayOrder: image.display_order,
                            })
                            setIsAddImageOpen(true)
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteImage(image.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      {!image.is_active && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Badge variant="secondary">Hidden</Badge>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-1 truncate">{image.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 truncate">{image.gallery_categories?.name}</p>
                      {image.description && <p className="text-xs text-gray-500 line-clamp-2">{image.description}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex justify-end">
              <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                    <DialogDescription>
                      {editingCategory ? "Update the category details" : "Create a new gallery category"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="categoryName">Category Name (English)</Label>
                      <Input
                        id="categoryName"
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                        placeholder="e.g., Food, Interior, Events"
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryNameDe">Category Name (German)</Label>
                      <Input
                        id="categoryNameDe"
                        value={categoryForm.nameDe}
                        onChange={(e) => setCategoryForm({ ...categoryForm, nameDe: e.target.value })}
                        placeholder="e.g., Essen, Innenraum, Veranstaltungen"
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryDescription">Description (English)</Label>
                      <Textarea
                        id="categoryDescription"
                        value={categoryForm.description}
                        onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                        placeholder="Optional description"
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryDescriptionDe">Description (German)</Label>
                      <Textarea
                        id="categoryDescriptionDe"
                        value={categoryForm.descriptionDe}
                        onChange={(e) => setCategoryForm({ ...categoryForm, descriptionDe: e.target.value })}
                        placeholder="Optional description in German"
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryDisplayOrder">Display Order</Label>
                      <Input
                        id="categoryDisplayOrder"
                        type="number"
                        value={categoryForm.displayOrder}
                        onChange={(e) =>
                          setCategoryForm({ ...categoryForm, displayOrder: Number.parseInt(e.target.value) })
                        }
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddCategoryOpen(false)
                        resetCategoryForm()
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={editingCategory ? handleUpdateCategory : handleAddCategory}>
                      {editingCategory ? "Update Category" : "Add Category"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Categories Grid */}
            {categories.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Plus className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No categories found</h3>
                  <p className="text-gray-500 mb-4">Create your first category to organize your gallery images</p>
                  <Button onClick={() => setIsAddCategoryOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Category
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((category) => (
                  <div key={category.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        {category.name_de && <p className="text-sm text-gray-600">{category.name_de}</p>}
                      </div>
                      <Badge variant={category.is_active ? "default" : "secondary"}>
                        {category.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    {category.description && <p className="text-sm text-gray-600">{category.description}</p>}

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingCategory(category)
                          setCategoryForm({
                            name: category.name,
                            nameDe: category.name_de || "",
                            description: category.description || "",
                            descriptionDe: category.description_de || "",
                            displayOrder: category.display_order,
                          })
                          setIsAddCategoryOpen(true)
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleCategoryVisibility(category.id, category.is_active)}
                      >
                        {category.is_active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteCategory(category.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
