"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useLanguage } from "@/contexts/language-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Edit, Trash2, Leaf, Wheat, Search, ChevronLeft, ChevronRight, Upload, X, Star } from "lucide-react"
import { supabase } from "@/lib/supabase-client"
import { SpecialMenuManager } from "./special-menu-manager"
import { OffersManager } from "./offers-manager"

interface MenuCategory {
  id: string
  name: string
  name_de?: string
  description?: string
  description_de?: string
  category_type: string
  display_order: number
  is_active: boolean
}

interface MenuItem {
  id: string
  category_id: string
  name: string
  name_de?: string
  description?: string
  description_de?: string
  price: number
  vat_rate: number
  image_url?: string
  ingredients?: string[]
  ingredients_de?: string[]
  allergens?: string[]
  dietary_restrictions?: string[]
  is_vegetarian: boolean
  is_vegan: boolean
  is_gluten_free: boolean
  is_non_veg: boolean
  alcohol_content?: number
  serving_size?: string
  calories?: number
  is_available: boolean
  is_featured: boolean
  display_order: number
}

// Updated allergen list with the new 34 allergens (German standards)
const ALLERGENS = {
  glutenhaltige: {
    en: "Gluten-containing grains",
    de: "Glutenhaltige",
    key: "glutenhaltige",
  },
  krebstiere: {
    en: "Crustaceans",
    de: "Krebstiere",
    key: "krebstiere",
  },
  eier: {
    en: "Eggs",
    de: "Eier",
    key: "eier",
  },
  fisch: {
    en: "Fish",
    de: "Fisch",
    key: "fisch",
  },
  erdnusse: {
    en: "Peanuts",
    de: "Erdnüsse",
    key: "erdnusse",
  },
  sojabohnen: {
    en: "Soybeans",
    de: "Sojabohnen",
    key: "sojabohnen",
  },
  milch: {
    en: "Milk",
    de: "Milch",
    key: "milch",
  },
  schalenfruchte: {
    en: "Tree nuts",
    de: "Schalenfrüchte",
    key: "schalenfruchte",
  },
  sellerie: {
    en: "Celery",
    de: "Sellerie",
    key: "sellerie",
  },
  senf: {
    en: "Mustard",
    de: "Senf",
    key: "senf",
  },
  sesam: {
    en: "Sesame",
    de: "Sesam",
    key: "sesam",
  },
  schwefeloxid_sulfite: {
    en: "Sulfur dioxide/Sulfites",
    de: "Schwefeloxid/Sulfite",
    key: "schwefeloxid_sulfite",
  },
  lupinen: {
    en: "Lupins",
    de: "Lupinen",
    key: "lupinen",
  },
  weichtiere: {
    en: "Molluscs",
    de: "Weichtiere",
    key: "weichtiere",
  },
  farbstoffe: {
    en: "Food coloring",
    de: "Farbstoffe",
    key: "farbstoffe",
  },
  konservierungsstoffe: {
    en: "Preservatives",
    de: "Konservierungsstoffe",
    key: "konservierungsstoffe",
  },
  antioxidationsmittel: {
    en: "Antioxidants",
    de: "Antioxidationsmittel",
    key: "antioxidationsmittel",
  },
  zitronensaure: {
    en: "Citric acid",
    de: "Zitronensäure",
    key: "zitronensaure",
  },
  lecithin: {
    en: "Lecithin",
    de: "Lecithin",
    key: "lecithin",
  },
  phosphat: {
    en: "Phosphate",
    de: "Phosphat",
    key: "phosphat",
  },
  nitripokelsalz: {
    en: "Nitrite curing salt",
    de: "Nitripökelsalz",
    key: "nitripokelsalz",
  },
  milcheiweiss: {
    en: "Milk protein",
    de: "Milcheiweiss",
    key: "milcheiweiss",
  },
  koffein: {
    en: "Caffeine",
    de: "Koffein",
    key: "koffein",
  },
  chinin: {
    en: "Quinine",
    de: "Chinin",
    key: "chinin",
  },
  sussstoff: {
    en: "Sweetener",
    de: "Süssstoff",
    key: "sussstoff",
  },
  phenylalaninquelle: {
    en: "Phenylalanine source",
    de: "Phenylalaninquelle",
    key: "phenylalaninquelle",
  },
  gewachst: {
    en: "Waxed",
    de: "Gewachst",
    key: "gewachst",
  },
  taurin: {
    en: "Taurine",
    de: "Taurin",
    key: "taurin",
  },
  sulfite: {
    en: "Sulfites",
    de: "Sulfite",
    key: "sulfite",
  },
  natriumnitrat: {
    en: "Sodium nitrate",
    de: "Natriumnitrat",
    key: "natriumnitrat",
  },
  sauerungsmittel: {
    en: "Acidifying agent",
    de: "Säuerungsmittel",
    key: "sauerungsmittel",
  },
  stabilisator: {
    en: "Stabilizer",
    de: "Stabilisator",
    key: "stabilisator",
  },
  laktose: {
    en: "Lactose",
    de: "Laktose",
    key: "laktose",
  },
  geschmacksverstarker: {
    en: "Flavor enhancer",
    de: "Geschmacksverstärker",
    key: "geschmacksverstarker",
  },
}

export default function MenuManagementPage() {
  const { user, userData, restaurant } = useAuth()
  const { language, t } = useLanguage()
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)

  // Helper function to get public URL for images
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return "/placeholder.svg"
    
    // If it's already a full URL, return as is
    if (imagePath.startsWith("http")) return imagePath
    
    // Get public URL from Supabase storage
    const { data } = supabase.storage.from("menu-images").getPublicUrl(imagePath)
    return data.publicUrl || "/placeholder.svg"
  }
  const [activeTab, setActiveTab] = useState("menu-items")
  const [showCategoryDialog, setShowCategoryDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)
  const [showSpecialDialog, setShowSpecialDialog] = useState(false)
  const [showOffersDialog, setShowOffersDialog] = useState(false)
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all")
  const [showUnavailable, setShowUnavailable] = useState(false)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)

  // Form states
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    name_de: "",
    description: "",
    description_de: "",
    category_type: "food",
    is_active: true,
  })

  const [itemForm, setItemForm] = useState({
    category_id: "",
    name: "",
    name_de: "",
    description: "",
    description_de: "",
    price: "",
    vat_rate: "19",
    ingredients: "",
    ingredients_de: "",
    allergens: [] as string[],
    is_vegetarian: false,
    is_vegan: false,
    is_gluten_free: false,
    is_non_veg: false,
    serving_size: "",
    calories: "",
    is_available: true,
    is_featured: false,
    image_url: "",
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [uploadingImage, setUploadingImage] = useState(false)

  // Add ref for file input to reset it properly
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (userData?.restaurant_id) {
      fetchMenuData()
    }
  }, [userData?.restaurant_id])

  const fetchMenuData = async () => {
    if (!userData?.restaurant_id) {
      console.log("No restaurant ID available")
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      console.log("Fetching menu data for restaurant:", userData.restaurant_id)

      // Fetch categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from("menu_categories")
        .select("*")
        .eq("restaurant_id", userData.restaurant_id)
        .order("display_order", { ascending: true })

      if (categoriesError) {
        console.error("Error fetching categories:", categoriesError)
        throw categoriesError
      }

      // Fetch menu items
      const { data: itemsData, error: itemsError } = await supabase
        .from("menu_items")
        .select("*")
        .eq("restaurant_id", userData.restaurant_id)
        .order("display_order", { ascending: true })

      if (itemsError) {
        console.error("Error fetching menu items:", itemsError)
        throw itemsError
      }

      console.log("Menu data loaded:", categoriesData?.length || 0, "categories,", itemsData?.length || 0, "items")
      setCategories(categoriesData || [])
      setMenuItems(itemsData || [])
    } catch (error) {
      console.error("Error fetching menu data:", error)
    } finally {
      setLoading(false)
    }
  }

  const resetItemForm = () => {
    setItemForm({
      category_id: "",
      name: "",
      name_de: "",
      description: "",
      description_de: "",
      price: "",
      vat_rate: "19",
      ingredients: "",
      ingredients_de: "",
      allergens: [],
      is_vegetarian: false,
      is_vegan: false,
      is_gluten_free: false,
      is_non_veg: false,
      serving_size: "",
      calories: "",
      is_available: true,
      is_featured: false,
      image_url: "",
    })
    setImageFile(null)
    setImagePreview("")
    setUploadingImage(false)
    setEditingItem(null)

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSaveCategory = async () => {
    if (!userData?.restaurant_id) {
      console.error("No restaurant ID available")
      alert("No restaurant ID available. Please ensure you are logged in.")
      return
    }

    try {
      const categoryData = {
        ...categoryForm,
        restaurant_id: userData.restaurant_id,
        display_order: editingCategory ? editingCategory.display_order : categories.length + 1,
      }

      // Map the category type from the form to the enum values
      let mappedCategoryType: string
      switch (categoryForm.category_type) {
        case "appetizer":
          mappedCategoryType = "vorspeisen"
          break
        case "food":
          mappedCategoryType = "hauptspeisen"
          break
        case "dessert":
          mappedCategoryType = "nachspeisen"
          break
        case "beverage":
          mappedCategoryType = "getraenke"
          break
        default:
          alert("Invalid category type")
          return
      }

      const { error } = await supabase.from("menu_categories").insert([
        {
          restaurant_id: userData.restaurant_id,
          name: categoryForm.name,
          name_de: categoryForm.name_de,
          description: categoryForm.description,
          description_de: categoryForm.description_de,
          category_type: mappedCategoryType,
          display_order: categories.length + 1,
          is_active: categoryForm.is_active,
        },
      ])

      if (error) {
        console.error("Database error:", error)
        alert(`Error saving category: ${error.message}. Please try again.`)
        return
      }

      await fetchMenuData()
      setShowCategoryDialog(false)
    } catch (error) {
      console.error("Error saving category:", error)
      alert(`Error saving category: ${error.message}. Please try again.`)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!userData?.restaurant_id) {
      console.error("No restaurant ID available")
      alert("No restaurant ID available. Please ensure you are logged in.")
      return
    }

    try {
      console.log("Deleting category:", categoryId)

      // First check if there are any menu items in this category
      const { data: items, error: itemsError } = await supabase
        .from("menu_items")
        .select("id")
        .eq("category_id", categoryId)
        .limit(1)

      if (itemsError) {
        console.error("Error checking menu items:", itemsError)
        alert(`Error checking menu items: ${itemsError.message}`)
        return
      }

      if (items && items.length > 0) {
        alert("Cannot delete category that contains menu items. Please move or delete the items first.")
        return
      }

      // Delete the category
      const { error } = await supabase
        .from("menu_categories")
        .delete()
        .eq("id", categoryId)
        .eq("restaurant_id", userData.restaurant_id)

      if (error) {
        console.error("Database error:", error)
        alert(`Error deleting category: ${error.message}`)
        return
      }

      console.log("Category deleted successfully")
      await fetchMenuData()
    } catch (error) {
      console.error("Error deleting category:", error)
      alert(`Error deleting category: ${error.message}`)
    }
  }

  const handleAllergenChange = (allergenKey: string, checked: boolean) => {
    const currentAllergens = [...itemForm.allergens]
    if (checked) {
      if (!currentAllergens.includes(allergenKey)) {
        currentAllergens.push(allergenKey)
      }
    } else {
      const index = currentAllergens.indexOf(allergenKey)
      if (index > -1) {
        currentAllergens.splice(index, 1)
      }
    }
    setItemForm({ ...itemForm, allergens: currentAllergens })
  }

  const getAllergenDisplayName = (allergenKey: string) => {
    const allergen = ALLERGENS[allergenKey as keyof typeof ALLERGENS]
    if (!allergen) return allergenKey
    return allergen[language as keyof typeof allergen] || allergen.en
  }

  const getCategoryItemCount = (categoryId: string) => {
    return menuItems.filter((item) => item.category_id === categoryId).length
  }

  const getCategoryByName = (categoryType: string) => {
    const typeMap: { [key: string]: string } = {
      food: "Main Courses",
      beverage: "Beverages",
      dessert: "Desserts",
      appetizer: "Appetizers",
    }
    return typeMap[categoryType] || categoryType
  }

  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name_de?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description_de?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = selectedCategoryFilter === "all" || item.category_id === selectedCategoryFilter

    const matchesAvailability = showUnavailable || item.is_available

    return matchesSearch && matchesCategory && matchesAvailability
  })

  const totalPages = Math.ceil(filteredMenuItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedMenuItems = filteredMenuItems.slice(startIndex, startIndex + itemsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedCategoryFilter, showUnavailable])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSaveItem = async () => {
    if (!userData?.restaurant_id) {
      console.error("No restaurant ID available")
      alert("No restaurant ID available. Please ensure you are logged in.")
      return
    }

    try {
      let imageUrl = itemForm.image_url
      if (imageFile) {
        setUploadingImage(true)
        const fileName = `${Date.now()}-${imageFile.name}`
        const { data, error } = await supabase.storage.from("menu-images").upload(fileName, imageFile)
        if (error) {
          console.error("Error uploading image:", error)
          alert(`Error uploading image: ${error.message}. Please try again.`)
          setUploadingImage(false)
          return
        }
        imageUrl = data?.path || ""
      }

      const itemData = {
        restaurant_id: userData.restaurant_id,
        category_id: itemForm.category_id,
        name: itemForm.name,
        name_de: itemForm.name_de || null,
        description: itemForm.description,
        description_de: itemForm.description_de || null,
        price: Number.parseFloat(itemForm.price),
        vat_rate: Number.parseFloat(itemForm.vat_rate),
        image_url: imageUrl,
        ingredients: itemForm.ingredients
          .split(",")
          .map((ingredient) => ingredient.trim())
          .filter((ingredient) => ingredient),
        ingredients_de: itemForm.ingredients_de
          .split(",")
          .map((ingredient) => ingredient.trim())
          .filter((ingredient) => ingredient),
        allergens: itemForm.allergens,
        is_vegetarian: itemForm.is_vegetarian,
        is_vegan: itemForm.is_vegan,
        is_gluten_free: itemForm.is_gluten_free,
        is_non_veg: itemForm.is_non_veg,
        serving_size: itemForm.serving_size || null,
        calories: itemForm.calories ? Number.parseFloat(itemForm.calories) : null,
        is_available: itemForm.is_available,
        is_featured: itemForm.is_featured,
        display_order: editingItem ? editingItem.display_order : menuItems.length + 1,
        updated_at: new Date().toISOString(),
      }

      let result
      if (editingItem) {
        // Update existing item
        result = await supabase
          .from("menu_items")
          .update(itemData)
          .eq("id", editingItem.id)
          .eq("restaurant_id", userData.restaurant_id)
      } else {
        // Create new item
        result = await supabase.from("menu_items").insert([itemData])
      }

      if (result.error) {
        console.error("Database error:", result.error)
        alert(`Error saving item: ${result.error.message}. Please try again.`)
        return
      }

      await fetchMenuData()
      setShowItemDialog(false)
      resetItemForm()
    } catch (error) {
      console.error("Error saving item:", error)
      alert(`Error saving item: ${error.message}. Please try again.`)
    } finally {
      setUploadingImage(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading menu data...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Menu Management</h1>
            <p className="text-gray-600 mt-1">Manage your restaurant's menu categories and items</p>
          </div>
          <div className="flex space-x-3">
            {/* Today's Special Button */}
            <Dialog open={showSpecialDialog} onOpenChange={setShowSpecialDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-yellow-50 border-yellow-200 text-yellow-800 hover:bg-yellow-100">
                  <Star className="w-4 h-4 mr-2" />
                  Today's Special
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Today's Special Menu</DialogTitle>
                  <DialogDescription>
                    Upload today's special menu image that will be displayed prominently on your restaurant website.
                  </DialogDescription>
                </DialogHeader>
                <SpecialMenuManager 
                  restaurantId={userData?.restaurant_id || ''} 
                  onClose={() => setShowSpecialDialog(false)}
                />
              </DialogContent>
            </Dialog>

            {/* Offers Management Button */}
            <Dialog open={showOffersDialog} onOpenChange={setShowOffersDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100">
                  <Star className="w-4 h-4 mr-2" />
                  Manage Offers
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Special Offers Management</DialogTitle>
                  <DialogDescription>
                    Upload multiple promotional images that will be displayed as special offers on your restaurant website.
                  </DialogDescription>
                </DialogHeader>
                <OffersManager 
                  restaurantId={userData?.restaurant_id || ''} 
                  onClose={() => setShowOffersDialog(false)}
                />
              </DialogContent>
            </Dialog>

            <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Category
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                  <DialogDescription>Create a new menu category to organize your items.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category-name" className="text-right">
                      Name (EN)
                    </Label>
                    <Input
                      id="category-name"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Appetizers"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category-name-de" className="text-right">
                      Name (DE)
                    </Label>
                    <Input
                      id="category-name-de"
                      value={categoryForm.name_de}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name_de: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Vorspeisen"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category-type" className="text-right">
                      Type
                    </Label>
                    <Select
                      value={categoryForm.category_type}
                      onValueChange={(value) => setCategoryForm({ ...categoryForm, category_type: value })}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="appetizer">Appetizers</SelectItem>
                        <SelectItem value="food">Main Courses</SelectItem>
                        <SelectItem value="dessert">Desserts</SelectItem>
                        <SelectItem value="beverage">Beverages</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category-description" className="text-right">
                      Description
                    </Label>
                    <Textarea
                      id="category-description"
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Optional description"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category-active" className="text-right">
                      Active
                    </Label>
                    <div className="col-span-3">
                      <Switch
                        id="category-active"
                        checked={categoryForm.is_active}
                        onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, is_active: checked })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowCategoryDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveCategory}>Create Category</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog
              open={showItemDialog}
              onOpenChange={(open) => {
                if (!open) {
                  resetItemForm()
                }
                setShowItemDialog(open)
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-orange-500 hover:bg-orange-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Menu Item
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingItem ? "Edit Menu Item" : "Add New Menu Item"}</DialogTitle>
                  <DialogDescription>
                    {editingItem ? "Update the menu item details." : "Add a new item to your menu."}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  {/* Category Selection */}
                  <div>
                    <Label htmlFor="item-category" className="text-sm font-medium">
                      Category *
                    </Label>
                    <Select
                      value={itemForm.category_id}
                      onValueChange={(value) => setItemForm({ ...itemForm, category_id: value })}
                    >
                      <SelectTrigger className="mt-1">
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

                  {/* Item Names */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="item-name" className="text-sm font-medium">
                        Item name in English *
                      </Label>
                      <Input
                        id="item-name"
                        value={itemForm.name}
                        onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                        className="mt-1"
                        placeholder="e.g., Margherita Pizza"
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-name-de" className="text-sm font-medium">
                        Item name in German
                      </Label>
                      <Input
                        id="item-name-de"
                        value={itemForm.name_de}
                        onChange={(e) => setItemForm({ ...itemForm, name_de: e.target.value })}
                        className="mt-1"
                        placeholder="e.g., Margherita Pizza"
                      />
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="item-description" className="text-sm font-medium">
                        Item description in English
                      </Label>
                      <Textarea
                        id="item-description"
                        value={itemForm.description}
                        onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                        className="mt-1"
                        placeholder="Item description in English"
                        rows={4}
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-description-de" className="text-sm font-medium">
                        Item description in German
                      </Label>
                      <Textarea
                        id="item-description-de"
                        value={itemForm.description_de}
                        onChange={(e) => setItemForm({ ...itemForm, description_de: e.target.value })}
                        className="mt-1"
                        placeholder="Item description in German"
                        rows={4}
                      />
                    </div>
                  </div>

                  {/* Price, VAT, Serving Size */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="item-price" className="text-sm font-medium">
                        Price (€) *
                      </Label>
                      <Input
                        id="item-price"
                        type="number"
                        step="0.01"
                        value={itemForm.price}
                        onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                        className="mt-1"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-vat" className="text-sm font-medium">
                        VAT Rate (%)
                      </Label>
                      <Input
                        id="item-vat"
                        type="number"
                        value={itemForm.vat_rate}
                        onChange={(e) => setItemForm({ ...itemForm, vat_rate: e.target.value })}
                        className="mt-1"
                        placeholder="7"
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-serving" className="text-sm font-medium">
                        Serving Size
                      </Label>
                      <Input
                        id="item-serving"
                        value={itemForm.serving_size}
                        onChange={(e) => setItemForm({ ...itemForm, serving_size: e.target.value })}
                        className="mt-1"
                        placeholder="e.g., 250ml, 300g"
                      />
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div>
                    <Label className="text-sm font-medium">Item Image (Optional)</Label>
                    <div className="mt-2">
                      {imagePreview || itemForm.image_url ? (
                        <div className="relative inline-block">
                          <img
                            src={imagePreview || getImageUrl(itemForm.image_url)}
                            alt="Menu item preview"
                            className="w-32 h-32 object-cover rounded-lg border"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = "/placeholder.svg"
                            }}
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => {
                              setImageFile(null)
                              setImagePreview("")
                              setItemForm({ ...itemForm, image_url: "" })
                            }}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                            id="image-upload"
                          />
                          <Label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center space-y-2">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Upload className="w-6 h-6 text-gray-400" />
                            </div>
                            <span className="text-sm text-gray-600">Click to upload image</span>
                            <span className="text-xs text-gray-400">PNG, JPG, WebP up to 2MB</span>
                          </Label>
                        </div>
                      )}
                      {uploadingImage && (
                        <div className="mt-2 flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          <span className="text-sm text-blue-600">Uploading image...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Ingredients */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="item-ingredients" className="text-sm font-medium">
                        Ingredients (English, comma separated)
                      </Label>
                      <Textarea
                        id="item-ingredients"
                        value={itemForm.ingredients}
                        onChange={(e) => setItemForm({ ...itemForm, ingredients: e.target.value })}
                        className="mt-1"
                        placeholder="tomato, cheese, basil"
                        rows={4}
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-ingredients-de" className="text-sm font-medium">
                        Ingredients (German, comma separated)
                      </Label>
                      <Textarea
                        id="item-ingredients-de"
                        value={itemForm.ingredients_de}
                        onChange={(e) => setItemForm({ ...itemForm, ingredients_de: e.target.value })}
                        className="mt-1"
                        placeholder="Tomate, Käse, Basilikum"
                        rows={4}
                      />
                    </div>
                  </div>

                  {/* Allergens - Updated with new 34 allergens */}
                  <div>
                    <Label className="text-sm font-medium">Allergens & Food Additives</Label>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-3 max-h-64 overflow-y-auto border rounded-lg p-4">
                      {Object.entries(ALLERGENS).map(([key, allergen]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`allergen-${key}`}
                            className="rounded border-gray-300"
                            checked={itemForm.allergens.includes(key)}
                            onChange={(e) => handleAllergenChange(key, e.target.checked)}
                          />
                          <Label htmlFor={`allergen-${key}`} className="text-sm">
                            {allergen[language as keyof typeof allergen] || allergen.en}
                          </Label>
                        </div>
                      ))}
                    </div>
                    {itemForm.allergens.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500">Selected allergens:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {itemForm.allergens.map((allergenKey) => (
                            <Badge key={allergenKey} variant="outline" className="text-xs">
                              {getAllergenDisplayName(allergenKey)}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dietary Options - Horizontal Toggle Switches */}
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-vegetarian"
                        checked={itemForm.is_vegetarian}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_vegetarian: checked })}
                      />
                      <Label htmlFor="item-vegetarian" className="text-sm font-medium">
                        Vegetarian
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-vegan"
                        checked={itemForm.is_vegan}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_vegan: checked })}
                      />
                      <Label htmlFor="item-vegan" className="text-sm font-medium">
                        Vegan
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-gluten-free"
                        checked={itemForm.is_gluten_free}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_gluten_free: checked })}
                      />
                      <Label htmlFor="item-gluten-free" className="text-sm font-medium">
                        Gluten Free
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-non-veg"
                        checked={itemForm.is_non_veg}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_non_veg: checked })}
                      />
                      <Label htmlFor="item-non-veg" className="text-sm font-medium">
                        Non-Veg
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-featured"
                        checked={itemForm.is_featured}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_featured: checked })}
                      />
                      <Label htmlFor="item-featured" className="text-sm font-medium">
                        Featured
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="item-available"
                        checked={itemForm.is_available}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_available: checked })}
                        className="data-[state=checked]:bg-orange-500"
                      />
                      <Label htmlFor="item-available" className="text-sm font-medium">
                        Available
                      </Label>
                    </div>
                  </div>
                </div>
                <DialogFooter className="flex justify-end space-x-3 pt-6">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowItemDialog(false)
                      resetItemForm()
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveItem} className="bg-orange-500 hover:bg-orange-600 text-white px-6">
                    {uploadingImage ? "Uploading..." : editingItem ? "Update Item" : "Create Item"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="menu-items" className="text-gray-600">
              Menu Items
            </TabsTrigger>
            <TabsTrigger value="categories" className="text-gray-900 font-medium">
              Categories
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-4">
            <div className="bg-white rounded-lg border">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold">Categories ({categories.length})</h2>
                <p className="text-gray-600 text-sm mt-1">Organize your menu items into categories</p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-500 font-medium">Name</TableHead>
                      <TableHead className="text-gray-500 font-medium">Type</TableHead>
                      <TableHead className="text-gray-500 font-medium">Items</TableHead>
                      <TableHead className="text-gray-500 font-medium">Order</TableHead>
                      <TableHead className="text-gray-500 font-medium">Status</TableHead>
                      <TableHead className="text-gray-500 font-medium">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">{category.name}</div>
                            {category.name_de && <div className="text-sm text-gray-500">{category.name_de}</div>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-900">{getCategoryByName(category.category_type)}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-900">{getCategoryItemCount(category.id)} items</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-900">{category.display_order}</span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={category.is_active ? "default" : "secondary"}
                            className={category.is_active ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
                          >
                            {category.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="ghost">
                              <Edit className="w-4 h-4 text-gray-600" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="ghost">
                                  <Trash2 className="w-4 h-4 text-gray-600" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Category</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{category.name}"? This action cannot be undone and
                                    will also delete all items in this category.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteCategory(category.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="menu-items" className="space-y-4">
            {/* Search and Filter Bar */}
            <div className="bg-white rounded-lg border p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategoryFilter} onValueChange={setSelectedCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center space-x-2">
                  <Switch id="show-unavailable" checked={showUnavailable} onCheckedChange={setShowUnavailable} />
                  <Label htmlFor="show-unavailable" className="text-sm font-medium whitespace-nowrap">
                    Show Unavailable
                  </Label>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold">Menu Items ({filteredMenuItems.length})</h2>
                <p className="text-gray-600 text-sm mt-1">Manage your menu items and their details</p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-500 font-medium">Name</TableHead>
                      <TableHead className="text-gray-500 font-medium">Category</TableHead>
                      <TableHead className="text-gray-500 font-medium">Price</TableHead>
                      <TableHead className="text-gray-500 font-medium">Options</TableHead>
                      <TableHead className="text-gray-500 font-medium">Status</TableHead>
                      <TableHead className="text-gray-500 font-medium">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedMenuItems.map((item) => {
                      const category = categories.find((cat) => cat.id === item.category_id)
                      return (
                        <TableRow key={item.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              {item.image_url && (
                                <div className="flex-shrink-0">
                                  <img
                                    src={getImageUrl(item.image_url)}
                                    alt={item.name}
                                    className="w-12 h-12 object-cover rounded-lg border"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement
                                      target.src = "/placeholder.svg"
                                    }}
                                  />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="font-medium text-gray-900 truncate">{item.name}</div>
                                {item.name_de && <div className="text-sm text-gray-500 truncate">{item.name_de}</div>}
                                {item.description && (
                                  <div className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</div>
                                )}
                                {item.allergens && item.allergens.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {item.allergens.slice(0, 2).map((allergenKey) => (
                                      <Badge key={allergenKey} variant="outline" className="text-xs">
                                        {getAllergenDisplayName(allergenKey)}
                                      </Badge>
                                    ))}
                                    {item.allergens.length > 2 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{item.allergens.length - 2} more
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-gray-900">{category?.name || "Unknown"}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-gray-900">€{item.price.toFixed(2)}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {item.is_vegetarian && (
                                <Badge variant="outline" className="text-green-700 border-green-200">
                                  <Leaf className="w-3 h-3 mr-1" />
                                  Veg
                                </Badge>
                              )}
                              {item.is_vegan && (
                                <Badge variant="outline" className="text-green-700 border-green-200">
                                  <Leaf className="w-3 h-3 mr-1" />
                                  Vegan
                                </Badge>
                              )}
                              {item.is_gluten_free && (
                                <Badge variant="outline" className="text-blue-700 border-blue-200">
                                  <Wheat className="w-3 h-3 mr-1" />
                                  GF
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col space-y-1">
                              <Badge
                                variant={item.is_available ? "default" : "secondary"}
                                className={item.is_available ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
                              >
                                {item.is_available ? "Available" : "Unavailable"}
                              </Badge>
                              {item.is_featured && (
                                <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Featured</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingItem(item)
                                  setItemForm({
                                    category_id: item.category_id,
                                    name: item.name,
                                    name_de: item.name_de || "",
                                    description: item.description || "",
                                    description_de: item.description_de || "",
                                    price: item.price.toString(),
                                    vat_rate: (item.vat_rate || 19).toString(),
                                    ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(", ") : "",
                                    ingredients_de: Array.isArray(item.ingredients_de)
                                      ? item.ingredients_de.join(", ")
                                      : "",
                                    allergens: Array.isArray(item.allergens) ? item.allergens : [],
                                    is_vegetarian: item.is_vegetarian,
                                    is_vegan: item.is_vegan,
                                    is_gluten_free: item.is_gluten_free,
                                    is_non_veg: item.is_non_veg,
                                    serving_size: item.serving_size || "",
                                    calories: item.calories ? item.calories.toString() : "",
                                    is_available: item.is_available,
                                    is_featured: item.is_featured,
                                    image_url: item.image_url || "",
                                  })
                                  setImagePreview(getImageUrl(item.image_url))
                                  setShowItemDialog(true)
                                }}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button size="sm" variant="ghost">
                                    <Trash2 className="w-4 h-4 text-gray-600" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Menu Item</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete "{item.name}"? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction>Delete</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t">
                  <div className="text-sm text-gray-700">
                    Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredMenuItems.length)} of{" "}
                    {filteredMenuItems.length} results
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
