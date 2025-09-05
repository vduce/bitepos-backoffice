"use server"

import { createClient } from "@/lib/supabase-client"
import { revalidatePath } from "next/cache"

// Valid allergens list for validation - these match the new database values you'll enter manually
const VALID_ALLERGENS = [
  "glutenhaltige",
  "krebstiere",
  "eier",
  "fisch",
  "erdnusse",
  "sojabohnen",
  "milch",
  "schalenfruchte",
  "sellerie",
  "senf",
  "sesam",
  "schwefeloxid_sulfite",
  "lupinen",
  "weichtiere",
  "farbstoffe",
  "konservierungsstoffe",
  "antioxidationsmittel",
  "zitronensaure",
  "lecithin",
  "phosphat",
  "nitripokelsalz",
  "milcheiweiss",
  "koffein",
  "chinin",
  "sussstoff",
  "phenylalaninquelle",
  "gewachst",
  "taurin",
  "sulfite",
  "natriumnitrat",
  "sauerungsmittel",
  "stabilisator",
  "laktose",
  "geschmacksverstarker",
]

// Allergen mapping from form keys to database values
const ALLERGEN_MAPPING: { [key: string]: string } = {
  // Direct mappings (form key = database value) - New German standard allergens
  glutenhaltige: "glutenhaltige",
  krebstiere: "krebstiere",
  eier: "eier",
  fisch: "fisch",
  erdnusse: "erdnusse",
  sojabohnen: "sojabohnen",
  milch: "milch",
  schalenfruchte: "schalenfruchte",
  sellerie: "sellerie",
  senf: "senf",
  sesam: "sesam",
  schwefeloxid_sulfite: "schwefeloxid_sulfite",
  lupinen: "lupinen",
  weichtiere: "weichtiere",
  farbstoffe: "farbstoffe",
  konservierungsstoffe: "konservierungsstoffe",
  antioxidationsmittel: "antioxidationsmittel",
  zitronensaure: "zitronensaure",
  lecithin: "lecithin",
  phosphat: "phosphat",
  nitripokelsalz: "nitripokelsalz",
  milcheiweiss: "milcheiweiss",
  koffein: "koffein",
  chinin: "chinin",
  sussstoff: "sussstoff",
  phenylalaninquelle: "phenylalaninquelle",
  gewachst: "gewachst",
  taurin: "taurin",
  sulfite: "sulfite",
  natriumnitrat: "natriumnitrat",
  sauerungsmittel: "sauerungsmittel",
  stabilisator: "stabilisator",
  laktose: "laktose",
  geschmacksverstarker: "geschmacksverstarker",

  // Backward compatibility mappings (old keys to new format)
  gluten: "glutenhaltige",
  glutenhaltiges: "glutenhaltige",
  glutenhaltig: "glutenhaltige",
  erdnuesse: "erdnusse",
  soja: "sojabohnen",
  schwefeldioxid: "schwefeloxid_sulfite",
  schwefeloxid: "schwefeloxid_sulfite",
}

// Validate allergens array
function validateAllergens(allergens: string[]): { valid: boolean; invalidAllergens: string[] } {
  if (!allergens || allergens.length === 0) {
    return { valid: true, invalidAllergens: [] }
  }

  const invalidAllergens = allergens.filter((allergen) => !VALID_ALLERGENS.includes(allergen))
  return {
    valid: invalidAllergens.length === 0,
    invalidAllergens,
  }
}

// Helper function to process allergens input
function processAllergens(allergensInput: any): string[] {
  if (!allergensInput) return []

  // If it's already an array, return it
  if (Array.isArray(allergensInput)) {
    return allergensInput.filter((item) => item && typeof item === "string")
  }

  // If it's a string, try to parse it
  if (typeof allergensInput === "string") {
    try {
      // Try JSON parse first
      const parsed = JSON.parse(allergensInput)
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && typeof item === "string")
      }
    } catch {
      // If JSON parse fails, try comma-separated
      return allergensInput
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item)
    }
  }

  return []
}

// Helper function to map allergens from form values to database enum values
function mapAllergensToDatabase(allergens: string[]): string[] {
  return allergens.map((allergen) => {
    const mapped = ALLERGEN_MAPPING[allergen]
    if (mapped) {
      return mapped
    }
    // If no mapping found, return the original value (it might already be correct)
    return allergen
  })
}

export async function saveMenuItem(formData: FormData) {
  const supabase = createClient()

  try {
    console.log("Saving menu item with form data")

    // Extract form data
    const id = formData.get("id") as string
    const restaurantId = formData.get("restaurantId") as string
    const categoryId = formData.get("categoryId") as string
    const name = formData.get("name") as string
    const nameDE = formData.get("nameDE") as string
    const description = formData.get("description") as string
    const descriptionDE = formData.get("descriptionDE") as string
    const price = formData.get("price") as string
    const vatRate = formData.get("vatRate") as string
    const imageUrl = formData.get("imageUrl") as string
    const ingredients = formData.get("ingredients") as string
    const ingredientsDE = formData.get("ingredientsDE") as string
    const allergensInput = formData.get("allergens") as string
    const isVegetarian = formData.get("isVegetarian") === "true"
    const isVegan = formData.get("isVegan") === "true"
    const isGlutenFree = formData.get("isGlutenFree") === "true"
    const isNonVeg = formData.get("isNonVeg") === "true"
    const isFeatured = formData.get("isFeatured") === "true"
    const isAvailable = formData.get("isAvailable") !== "false"
    const displayOrder = formData.get("displayOrder") as string

    console.log("Form data extracted:", {
      id,
      restaurantId,
      categoryId,
      name,
      price,
      allergensInput,
      isVegetarian,
      isNonVeg,
      isFeatured,
    })

    // Validate required fields
    if (!restaurantId || !categoryId || !name || !price) {
      return {
        success: false,
        error: "Missing required fields: restaurantId, categoryId, name, and price are required",
      }
    }

    // Process allergens
    let allergens = processAllergens(allergensInput)
    console.log("Processed allergens from form:", allergens)

    // Map allergens to database enum values
    allergens = mapAllergensToDatabase(allergens)
    console.log("Mapped allergens for database:", allergens)

    // Validate allergens
    if (allergens.length > 0) {
      const allergenValidation = validateAllergens(allergens)
      if (!allergenValidation.valid) {
        return {
          success: false,
          error: `Invalid allergens: ${allergenValidation.invalidAllergens.join(", ")}. Valid allergens are: ${VALID_ALLERGENS.join(", ")}`,
        }
      }
    }

    // Process ingredients
    const ingredientsArray = ingredients
      ? ingredients
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item)
      : []
    const ingredientsDEArray = ingredientsDE
      ? ingredientsDE
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item)
      : []

    // Prepare data for database
    const itemData = {
      restaurant_id: restaurantId,
      category_id: categoryId,
      name: name,
      name_de: nameDE || null,
      description: description || "",
      description_de: descriptionDE || null,
      price: Number.parseFloat(price),
      vat_rate: vatRate ? Number.parseFloat(vatRate) : null,
      image_url: imageUrl || null,
      ingredients: ingredientsArray,
      ingredients_de: ingredientsDEArray,
      allergens: allergens,
      is_vegetarian: isVegetarian,
      is_vegan: isVegan,
      is_gluten_free: isGlutenFree,
      is_non_veg: isNonVeg,
      is_featured: isFeatured,
      is_available: isAvailable,
      display_order: displayOrder ? Number.parseInt(displayOrder) : 0,
      updated_at: new Date().toISOString(),
    }

    console.log("Prepared item data for database:", itemData)

    let result
    if (id) {
      // Update existing item
      console.log("Updating existing menu item:", id)
      result = await supabase
        .from("menu_items")
        .update(itemData)
        .eq("id", id)
        .eq("restaurant_id", restaurantId)
        .select()
        .single()
    } else {
      // Create new item
      console.log("Creating new menu item")
      result = await supabase
        .from("menu_items")
        .insert([
          {
            ...itemData,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single()
    }

    if (result.error) {
      console.error("Database error:", result.error)

      // Handle specific allergen enum errors
      if (
        result.error.message.includes("allergen_type") ||
        result.error.message.includes("invalid input value for enum")
      ) {
        return {
          success: false,
          error: `Invalid allergen value. The allergen "${result.error.message.match(/"([^"]+)"/)?.[1] || "unknown"}" is not valid. Please run the database migration script to update the allergen system. Error: ${result.error.message}`,
        }
      }

      return {
        success: false,
        error: `Database error: ${result.error.message}`,
      }
    }

    console.log("Menu item saved successfully:", result.data.id)

    // Revalidate the menu management page
    revalidatePath("/menu-management")
    revalidatePath(`/menu/${restaurantId}`)

    return {
      success: true,
      data: result.data,
    }
  } catch (error) {
    console.error("Error saving menu item:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

export async function deleteMenuItem(id: string, restaurantId: string) {
  const supabase = createClient()

  try {
    console.log("Deleting menu item:", id)

    const { error } = await supabase.from("menu_items").delete().eq("id", id).eq("restaurant_id", restaurantId)

    if (error) {
      console.error("Database error:", error)
      return {
        success: false,
        error: `Database error: ${error.message}`,
      }
    }

    console.log("Menu item deleted successfully")

    // Revalidate the menu management page
    revalidatePath("/menu-management")
    revalidatePath(`/menu/${restaurantId}`)

    return {
      success: true,
    }
  } catch (error) {
    console.error("Error deleting menu item:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

export async function createMenuCategory(formData: FormData) {
  const supabase = createClient()

  try {
    console.log("Creating menu category")

    const restaurantId = formData.get("restaurantId") as string
    const name = formData.get("name") as string
    const nameDE = formData.get("nameDE") as string
    const description = formData.get("description") as string
    const descriptionDE = formData.get("descriptionDE") as string
    const categoryType = formData.get("categoryType") as string

    // Map the category type from the form to the enum values
    let mappedCategoryType: string
    switch (categoryType) {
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
        return {
          success: false,
          error: "Invalid category type",
        }
    }

    const displayOrder = formData.get("displayOrder") as string

    if (!restaurantId || !name) {
      return {
        success: false,
        error: "Restaurant ID and category name are required",
      }
    }

    const { data, error } = await supabase
      .from("menu_categories")
      .insert([
        {
          restaurant_id: restaurantId,
          name: name,
          name_de: nameDE || null,
          description: description || null,
          description_de: descriptionDE || null,
          category_type: mappedCategoryType,
          display_order: displayOrder ? Number.parseInt(displayOrder) : 0,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Database error:", error)
      return {
        success: false,
        error: `Database error: ${error.message}`,
      }
    }

    console.log("Menu category created successfully:", data.id)

    // Revalidate the menu management page
    revalidatePath("/menu-management")

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("Error creating menu category:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

export async function deleteMenuCategory(id: string, restaurantId: string) {
  const supabase = createClient()

  try {
    console.log("Deleting menu category:", id)

    // First check if there are any menu items in this category
    const { data: items, error: itemsError } = await supabase
      .from("menu_items")
      .select("id")
      .eq("category_id", id)
      .limit(1)

    if (itemsError) {
      console.error("Error checking menu items:", itemsError)
      return {
        success: false,
        error: `Error checking menu items: ${itemsError.message}`,
      }
    }

    if (items && items.length > 0) {
      return {
        success: false,
        error: "Cannot delete category that contains menu items. Please move or delete the items first.",
      }
    }

    // Delete the category
    const { error } = await supabase.from("menu_categories").delete().eq("id", id).eq("restaurant_id", restaurantId)

    if (error) {
      console.error("Database error:", error)
      return {
        success: false,
        error: `Database error: ${error.message}`,
      }
    }

    console.log("Menu category deleted successfully")

    // Revalidate the menu management page
    revalidatePath("/menu-management")

    return {
      success: true,
    }
  } catch (error) {
    console.error("Error deleting menu category:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}
