import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase-client"

// Valid allergens list for validation
const VALID_ALLERGENS = [
  "gluten",
  "krebstiere",
  "eier",
  "fisch",
  "erdnuesse",
  "soja",
  "milch",
  "schalenfruchte",
  "sellerie",
  "senf",
  "sesam",
  "schwefeldioxid",
  "lupinen",
  "weichtiere",
  "mais",
  "reis",
  "hafer",
  "gerste",
  "roggen",
  "weizen",
  "dinkel",
  "kamut",
  "mandeln",
  "haselnuesse",
  "walnuesse",
  "cashewnuesse",
  "pistazien",
  "paranuss",
  "macadamia",
  "pekannuss",
  "queenslandnuss",
  "laktose",
  "histamin",
  "fruktose",
]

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

export async function GET(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  try {
    const supabase = createClient()
    const { restaurantId } = await params
    console.log("Fetching menu for restaurant ID:", restaurantId)

    // Validate restaurant ID
    if (!restaurantId) {
      console.error("No restaurant ID provided")
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant ID is required",
        },
        { status: 400 },
      )
    }

    // First, verify the restaurant exists and is active
    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id, name, is_active")
      .eq("id", restaurantId)
      .eq("is_active", true)
      .single()

    if (restaurantError) {
      console.error("Error fetching restaurant:", restaurantError)
      return NextResponse.json(
        {
          success: false,
          error: "Restaurant not found",
          details: restaurantError.message,
        },
        { status: 404 },
      )
    }

    console.log("Restaurant found:", restaurant.name, "ID:", restaurant.id)

    // Fetch menu categories
    const { data: categories, error: categoriesError } = await supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true)
      .order("display_order", { ascending: true })

    if (categoriesError) {
      console.error("Error fetching categories:", categoriesError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch menu categories",
          details: categoriesError.message,
        },
        { status: 500 },
      )
    }

    console.log("Categories fetched:", categories?.length || 0)

    // Fetch menu items
    const { data: menuItems, error: itemsError } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_available", true)
      .order("display_order", { ascending: true })

    if (itemsError) {
      console.error("Error fetching menu items:", itemsError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch menu items",
          details: itemsError.message,
        },
        { status: 500 },
      )
    }

    console.log("Menu items fetched:", menuItems?.length || 0)

    // Process menu items to ensure allergens are properly formatted
    const processedMenuItems =
      menuItems?.map((item) => ({
        ...item,
        allergens: Array.isArray(item.allergens) ? item.allergens : [],
        ingredients: Array.isArray(item.ingredients) ? item.ingredients : [],
        ingredients_de: Array.isArray(item.ingredients_de) ? item.ingredients_de : [],
      })) || []

    // Filter featured items
    const featuredItems = processedMenuItems.filter((item) => item.is_featured)

    // Group items by category
    const groupedData =
      categories?.map((category) => ({
        ...category,
        items: processedMenuItems.filter((item) => item.category_id === category.id),
      })) || []

    // Calculate statistics
    const stats = {
      totalCategories: categories?.length || 0,
      activeCategories: categories?.filter((cat) => cat.is_active).length || 0,
      totalItems: processedMenuItems.length,
      availableItems: processedMenuItems.filter((item) => item.is_available).length,
      featuredItems: featuredItems.length,
    }

    console.log("Menu data processed successfully:", stats)

    return NextResponse.json({
      success: true,
      restaurant,
      categories: categories || [],
      menuItems: processedMenuItems,
      featuredItems,
      data: groupedData,
      stats,
    })
  } catch (error) {
    console.error("Unexpected error in menu API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  try {
    const supabase = createClient()
    const { restaurantId } = await params
    const body = await request.json()

    console.log("Creating menu item for restaurant:", restaurantId)
    console.log("Request body:", body)

    // Validate required fields
    if (!body.name || !body.category_id || body.price === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: name, category_id, and price are required",
        },
        { status: 400 },
      )
    }

    // Validate allergens if provided
    if (body.allergens) {
      const allergenValidation = validateAllergens(body.allergens)
      if (!allergenValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid allergens: ${allergenValidation.invalidAllergens.join(", ")}`,
            validAllergens: VALID_ALLERGENS,
          },
          { status: 400 },
        )
      }
    }

    // Create the menu item
    const { data, error } = await supabase
      .from("menu_items")
      .insert([
        {
          restaurant_id: restaurantId,
          category_id: body.category_id,
          name: body.name,
          name_de: body.name_de || null,
          description: body.description || "",
          description_de: body.description_de || null,
          price: Number.parseFloat(body.price),
          vat_rate: body.vat_rate ? Number.parseFloat(body.vat_rate) : null,
          image_url: body.image_url || null,
          ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
          ingredients_de: Array.isArray(body.ingredients_de) ? body.ingredients_de : [],
          allergens: Array.isArray(body.allergens) ? body.allergens : [],
          dietary_restrictions: Array.isArray(body.dietary_restrictions) ? body.dietary_restrictions : [],
          is_vegetarian: Boolean(body.is_vegetarian),
          is_vegan: Boolean(body.is_vegan),
          is_gluten_free: Boolean(body.is_gluten_free),
          is_non_veg: Boolean(body.is_non_veg),
          alcohol_content: body.alcohol_content ? Number.parseFloat(body.alcohol_content) : null,
          serving_size: body.serving_size || null,
          calories: body.calories ? Number.parseInt(body.calories) : null,
          is_available: body.is_available !== false,
          is_featured: Boolean(body.is_featured),
          display_order: body.display_order || 0,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Database error creating menu item:", error)

      // Handle specific allergen enum errors
      if (error.message.includes("allergen_type") || error.message.includes("invalid input value for enum")) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid allergen value. Please run the database migration script to update the allergen system.",
            details: error.message,
            validAllergens: VALID_ALLERGENS,
          },
          { status: 400 },
        )
      }

      return NextResponse.json(
        {
          success: false,
          error: "Failed to create menu item",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log("Menu item created successfully:", data.id)

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error("Unexpected error creating menu item:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  try {
    const supabase = createClient()
    const { restaurantId } = await params
    const body = await request.json()

    console.log("Updating menu item for restaurant:", restaurantId)
    console.log("Request body:", body)

    if (!body.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Menu item ID is required for updates",
        },
        { status: 400 },
      )
    }

    // Validate allergens if provided
    if (body.allergens) {
      const allergenValidation = validateAllergens(body.allergens)
      if (!allergenValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid allergens: ${allergenValidation.invalidAllergens.join(", ")}`,
            validAllergens: VALID_ALLERGENS,
          },
          { status: 400 },
        )
      }
    }

    // Prepare update data
    const updateData: any = {}

    // Only update fields that are provided
    if (body.name !== undefined) updateData.name = body.name
    if (body.name_de !== undefined) updateData.name_de = body.name_de
    if (body.description !== undefined) updateData.description = body.description
    if (body.description_de !== undefined) updateData.description_de = body.description_de
    if (body.price !== undefined) updateData.price = Number.parseFloat(body.price)
    if (body.vat_rate !== undefined) updateData.vat_rate = body.vat_rate ? Number.parseFloat(body.vat_rate) : null
    if (body.image_url !== undefined) updateData.image_url = body.image_url
    if (body.ingredients !== undefined) updateData.ingredients = Array.isArray(body.ingredients) ? body.ingredients : []
    if (body.ingredients_de !== undefined)
      updateData.ingredients_de = Array.isArray(body.ingredients_de) ? body.ingredients_de : []
    if (body.allergens !== undefined) updateData.allergens = Array.isArray(body.allergens) ? body.allergens : []
    if (body.dietary_restrictions !== undefined)
      updateData.dietary_restrictions = Array.isArray(body.dietary_restrictions) ? body.dietary_restrictions : []
    if (body.is_vegetarian !== undefined) updateData.is_vegetarian = Boolean(body.is_vegetarian)
    if (body.is_vegan !== undefined) updateData.is_vegan = Boolean(body.is_vegan)
    if (body.is_gluten_free !== undefined) updateData.is_gluten_free = Boolean(body.is_gluten_free)
    if (body.is_non_veg !== undefined) updateData.is_non_veg = Boolean(body.is_non_veg)
    if (body.alcohol_content !== undefined)
      updateData.alcohol_content = body.alcohol_content ? Number.parseFloat(body.alcohol_content) : null
    if (body.serving_size !== undefined) updateData.serving_size = body.serving_size
    if (body.calories !== undefined) updateData.calories = body.calories ? Number.parseInt(body.calories) : null
    if (body.is_available !== undefined) updateData.is_available = Boolean(body.is_available)
    if (body.is_featured !== undefined) updateData.is_featured = Boolean(body.is_featured)
    if (body.display_order !== undefined) updateData.display_order = body.display_order || 0
    if (body.category_id !== undefined) updateData.category_id = body.category_id

    // Always update the updated_at timestamp
    updateData.updated_at = new Date().toISOString()

    // Update the menu item
    const { data, error } = await supabase
      .from("menu_items")
      .update(updateData)
      .eq("id", body.id)
      .eq("restaurant_id", restaurantId)
      .select()
      .single()

    if (error) {
      console.error("Database error updating menu item:", error)

      // Handle specific allergen enum errors
      if (error.message.includes("allergen_type") || error.message.includes("invalid input value for enum")) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid allergen value. Please run the database migration script to update the allergen system.",
            details: error.message,
            validAllergens: VALID_ALLERGENS,
          },
          { status: 400 },
        )
      }

      return NextResponse.json(
        {
          success: false,
          error: "Failed to update menu item",
          details: error.message,
        },
        { status: 500 },
      )
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "Menu item not found or you don't have permission to update it",
        },
        { status: 404 },
      )
    }

    console.log("Menu item updated successfully:", data.id)

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error("Unexpected error updating menu item:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  try {
    const supabase = createClient()
    const { restaurantId } = await params
    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get("id")

    console.log("Deleting menu item:", itemId, "for restaurant:", restaurantId)

    if (!itemId) {
      return NextResponse.json(
        {
          success: false,
          error: "Menu item ID is required",
        },
        { status: 400 },
      )
    }

    // Delete the menu item
    const { data, error } = await supabase
      .from("menu_items")
      .delete()
      .eq("id", itemId)
      .eq("restaurant_id", restaurantId)
      .select()
      .single()

    if (error) {
      console.error("Database error deleting menu item:", error)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to delete menu item",
          details: error.message,
        },
        { status: 500 },
      )
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "Menu item not found or you don't have permission to delete it",
        },
        { status: 404 },
      )
    }

    console.log("Menu item deleted successfully:", itemId)

    return NextResponse.json({
      success: true,
      message: "Menu item deleted successfully",
    })
  } catch (error) {
    console.error("Unexpected error deleting menu item:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
