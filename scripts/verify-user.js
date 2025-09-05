// Node.js script to verify user programmatically
// Run this with: node scripts/verify-user.js

const { createClient } = require("@supabase/supabase-js")

const supabaseUrl = "https://lwvwhvozngmabgipjmdd.supabase.co"
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY // You'll need this from Supabase dashboard

if (!supabaseServiceKey) {
  console.error("Please set SUPABASE_SERVICE_ROLE_KEY environment variable")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function verifyUser(email) {
  try {
    console.log(`Verifying user: ${email}`)

    // 1. Check if user exists in our users table
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select(`
        *,
        restaurants (
          id,
          name,
          subscription_plan,
          subscription_status
        )
      `)
      .eq("email", email)
      .single()

    if (userError) {
      console.error("Error fetching user:", userError)
      return
    }

    if (!userData) {
      console.error("User not found in users table")
      return
    }

    console.log("User found:", {
      id: userData.id,
      email: userData.email,
      name: `${userData.first_name} ${userData.last_name}`,
      role: userData.role,
      verified: userData.email_verified,
      active: userData.is_active,
      restaurant: userData.restaurants?.name,
    })

    // 2. Update user verification status
    const { error: updateError } = await supabase
      .from("users")
      .update({
        email_verified: true,
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq("email", email)

    if (updateError) {
      console.error("Error updating user:", updateError)
      return
    }

    // 3. Update restaurant status
    if (userData.restaurant_id) {
      const { error: restaurantError } = await supabase
        .from("restaurants")
        .update({
          subscription_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", userData.restaurant_id)

      if (restaurantError) {
        console.error("Error updating restaurant:", restaurantError)
        return
      }
    }

    console.log("✅ User verification completed successfully!")
    console.log("You can now login with:", email)
  } catch (error) {
    console.error("Unexpected error:", error)
  }
}

// Run the verification
verifyUser("chintanp@yopmail.com")
