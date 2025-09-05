"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Save, Loader2 } from "lucide-react"
import { saveMenuItem } from "@/lib/actions"
import { processAllergens } from "@/lib/safe-string-utils"

// Updated allergen list with 34 allergens
const ALLERGENS = [
  { key: "gluten", label: "Gluten", labelDE: "Gluten" },
  { key: "krebstiere", label: "Crustaceans", labelDE: "Krebstiere" },
  { key: "eier", label: "Eggs", labelDE: "Eier" },
  { key: "fisch", label: "Fish", labelDE: "Fisch" },
  { key: "erdnuesse", label: "Peanuts", labelDE: "Erdnüsse" },
  { key: "soja", label: "Soybeans", labelDE: "Soja" },
  { key: "milch", label: "Milk", labelDE: "Milch" },
  { key: "schalenfruchte", label: "Tree Nuts", labelDE: "Schalenfrüchte" },
  { key: "sellerie", label: "Celery", labelDE: "Sellerie" },
  { key: "senf", label: "Mustard", labelDE: "Senf" },
  { key: "sesam", label: "Sesame", labelDE: "Sesam" },
  { key: "schwefeldioxid", label: "Sulphur Dioxide", labelDE: "Schwefeldioxid" },
  { key: "lupinen", label: "Lupin", labelDE: "Lupinen" },
  { key: "weichtiere", label: "Molluscs", labelDE: "Weichtiere" },
  { key: "mais", label: "Corn", labelDE: "Mais" },
  { key: "reis", label: "Rice", labelDE: "Reis" },
  { key: "hafer", label: "Oats", labelDE: "Hafer" },
  { key: "gerste", label: "Barley", labelDE: "Gerste" },
  { key: "roggen", label: "Rye", labelDE: "Roggen" },
  { key: "weizen", label: "Wheat", labelDE: "Weizen" },
  { key: "dinkel", label: "Spelt", labelDE: "Dinkel" },
  { key: "kamut", label: "Kamut", labelDE: "Kamut" },
  { key: "mandeln", label: "Almonds", labelDE: "Mandeln" },
  { key: "haselnuesse", label: "Hazelnuts", labelDE: "Haselnüsse" },
  { key: "walnuesse", label: "Walnuts", labelDE: "Walnüsse" },
  { key: "cashewnuesse", label: "Cashews", labelDE: "Cashewnüsse" },
  { key: "pistazien", label: "Pistachios", labelDE: "Pistazien" },
  { key: "paranuss", label: "Brazil Nuts", labelDE: "Paranuss" },
  { key: "macadamia", label: "Macadamia", labelDE: "Macadamia" },
  { key: "pekannuss", label: "Pecan", labelDE: "Pekannuss" },
  { key: "queenslandnuss", label: "Queensland Nut", labelDE: "Queenslandnuss" },
  { key: "laktose", label: "Lactose", labelDE: "Laktose" },
  { key: "histamin", label: "Histamine", labelDE: "Histamin" },
  { key: "fruktose", label: "Fructose", labelDE: "Fruktose" },
]

interface MenuItemFormProps {
  item?: any
  categories: any[]
  restaurantId: string
  onSave: () => void
  onCancel: () => void
}

export function MenuItemForm({ item, categories, restaurantId, onSave, onCancel }: MenuItemFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    nameDE: "",
    description: "",
    descriptionDE: "",
    price: "",
    vatRate: "",
    categoryId: "",
    imageUrl: "",
    ingredients: "",
    ingredientsDE: "",
    allergens: [] as string[],
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    isNonVeg: false,
    isFeatured: false,
    isAvailable: true,
    displayOrder: "",
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Initialize form data when item changes
  useEffect(() => {
    if (item) {
      const processedAllergens = processAllergens(item.allergens)

      setFormData({
        name: item.name || "",
        nameDE: item.name_de || "",
        description: item.description || "",
        descriptionDE: item.description_de || "",
        price: item.price?.toString() || "",
        vatRate: item.vat_rate?.toString() || "",
        categoryId: item.category_id || "",
        imageUrl: item.image_url || "",
        ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(", ") : item.ingredients || "",
        ingredientsDE: Array.isArray(item.ingredients_de) ? item.ingredients_de.join(", ") : item.ingredients_de || "",
        allergens: processedAllergens,
        isVegetarian: Boolean(item.is_vegetarian),
        isVegan: Boolean(item.is_vegan),
        isGlutenFree: Boolean(item.is_gluten_free),
        isNonVeg: Boolean(item.is_non_veg),
        isFeatured: Boolean(item.is_featured),
        isAvailable: Boolean(item.is_available !== false),
        displayOrder: item.display_order?.toString() || "",
      })
    } else {
      // Reset form for new item
      setFormData({
        name: "",
        nameDE: "",
        description: "",
        descriptionDE: "",
        price: "",
        vatRate: "",
        categoryId: categories[0]?.id || "",
        imageUrl: "",
        ingredients: "",
        ingredientsDE: "",
        allergens: [],
        isVegetarian: false,
        isVegan: false,
        isGlutenFree: false,
        isNonVeg: false,
        isFeatured: false,
        isAvailable: true,
        displayOrder: "",
      })
    }
  }, [item, categories])

  const handleAllergenToggle = (allergenKey: string) => {
    setFormData((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergenKey)
        ? prev.allergens.filter((a) => a !== allergenKey)
        : [...prev.allergens, allergenKey],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")

    try {
      const formDataToSubmit = new FormData()

      // Add all form fields
      if (item?.id) formDataToSubmit.append("id", item.id)
      formDataToSubmit.append("restaurantId", restaurantId)
      formDataToSubmit.append("categoryId", formData.categoryId)
      formDataToSubmit.append("name", formData.name)
      formDataToSubmit.append("nameDE", formData.nameDE)
      formDataToSubmit.append("description", formData.description)
      formDataToSubmit.append("descriptionDE", formData.descriptionDE)
      formDataToSubmit.append("price", formData.price)
      formDataToSubmit.append("vatRate", formData.vatRate)
      formDataToSubmit.append("imageUrl", formData.imageUrl)
      formDataToSubmit.append("ingredients", formData.ingredients)
      formDataToSubmit.append("ingredientsDE", formData.ingredientsDE)
      formDataToSubmit.append("allergens", JSON.stringify(formData.allergens))
      formDataToSubmit.append("isVegetarian", formData.isVegetarian.toString())
      formDataToSubmit.append("isVegan", formData.isVegan.toString())
      formDataToSubmit.append("isGlutenFree", formData.isGlutenFree.toString())
      formDataToSubmit.append("isNonVeg", formData.isNonVeg.toString())
      formDataToSubmit.append("isFeatured", formData.isFeatured.toString())
      formDataToSubmit.append("isAvailable", formData.isAvailable.toString())
      formDataToSubmit.append("displayOrder", formData.displayOrder)

      console.log("Submitting form data:", {
        name: formData.name,
        allergens: formData.allergens,
        categoryId: formData.categoryId,
        price: formData.price,
      })

      const result = await saveMenuItem(formDataToSubmit)

      if (result.success) {
        console.log("Menu item saved successfully")
        onSave()
      } else {
        console.error("Error saving item:", result.error)
        setError(result.error || "Failed to save menu item")
      }
    } catch (error) {
      console.error("Error saving menu item:", error)
      setError(error instanceof Error ? error.message : "An unexpected error occurred")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{item ? "Edit Menu Item" : "Add New Menu Item"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name (English) *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="nameDE">Name (German)</Label>
              <Input
                id="nameDE"
                value={formData.nameDE}
                onChange={(e) => setFormData((prev) => ({ ...prev, nameDE: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="description">Description (English)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="descriptionDE">Description (German)</Label>
              <Textarea
                id="descriptionDE"
                value={formData.descriptionDE}
                onChange={(e) => setFormData((prev) => ({ ...prev, descriptionDE: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          {/* Price and Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="price">Price (€) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="vatRate">VAT Rate (%)</Label>
              <Input
                id="vatRate"
                type="number"
                step="0.01"
                value={formData.vatRate}
                onChange={(e) => setFormData((prev) => ({ ...prev, vatRate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="categoryId">Category *</Label>
              <select
                id="categoryId"
                value={formData.categoryId}
                onChange={(e) => setFormData((prev) => ({ ...prev, categoryId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Image and Ingredients */}
          <div>
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ingredients">Ingredients (English, comma-separated)</Label>
              <Textarea
                id="ingredients"
                value={formData.ingredients}
                onChange={(e) => setFormData((prev) => ({ ...prev, ingredients: e.target.value }))}
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="ingredientsDE">Ingredients (German, comma-separated)</Label>
              <Textarea
                id="ingredientsDE"
                value={formData.ingredientsDE}
                onChange={(e) => setFormData((prev) => ({ ...prev, ingredientsDE: e.target.value }))}
                rows={2}
              />
            </div>
          </div>

          {/* Allergens */}
          <div>
            <Label>Allergens</Label>
            <div className="mt-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {ALLERGENS.map((allergen) => (
                  <div key={allergen.key} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`allergen-${allergen.key}`}
                      checked={formData.allergens.includes(allergen.key)}
                      onChange={() => handleAllergenToggle(allergen.key)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label
                      htmlFor={`allergen-${allergen.key}`}
                      className="text-sm font-medium text-gray-700 cursor-pointer"
                    >
                      {allergen.labelDE}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Allergens Display */}
            {formData.allergens.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Selected Allergens:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.allergens.map((allergenKey) => {
                    const allergen = ALLERGENS.find((a) => a.key === allergenKey)
                    return (
                      <Badge key={allergenKey} variant="secondary" className="flex items-center gap-1">
                        {allergen?.labelDE || allergenKey}
                        <button
                          type="button"
                          onClick={() => handleAllergenToggle(allergenKey)}
                          className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Dietary Options */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="isVegetarian"
                checked={formData.isVegetarian}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isVegetarian: checked }))}
              />
              <Label htmlFor="isVegetarian">Vegetarian</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isVegan"
                checked={formData.isVegan}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isVegan: checked }))}
              />
              <Label htmlFor="isVegan">Vegan</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isGlutenFree"
                checked={formData.isGlutenFree}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isGlutenFree: checked }))}
              />
              <Label htmlFor="isGlutenFree">Gluten Free</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isNonVeg"
                checked={formData.isNonVeg}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isNonVeg: checked }))}
              />
              <Label htmlFor="isNonVeg">Non-Vegetarian</Label>
            </div>
          </div>

          {/* Status Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="isFeatured"
                checked={formData.isFeatured}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isFeatured: checked }))}
              />
              <Label htmlFor="isFeatured">Featured Item</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isAvailable"
                checked={formData.isAvailable}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isAvailable: checked }))}
              />
              <Label htmlFor="isAvailable">Available</Label>
            </div>
            <div>
              <Label htmlFor="displayOrder">Display Order</Label>
              <Input
                id="displayOrder"
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData((prev) => ({ ...prev, displayOrder: e.target.value }))}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {item ? "Update" : "Create"} Item
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
