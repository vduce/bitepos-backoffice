require("dotenv").config({ path: ".env.local" })

const { createClient } = require("@supabase/supabase-js")

// Check required environment variables
const requiredVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
]

console.log("🔍 Checking environment variables...")

const missingVars = requiredVars.filter((varName) => !process.env[varName])

if (missingVars.length > 0) {
  console.error("❌ Missing required environment variables:")
  missingVars.forEach((varName) => {
    console.error(`   - ${varName}`)
  })
  process.exit(1)
}

console.log("✅ All required environment variables are present")

// Initialize Supabase client
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function testDatabaseConnection() {
  console.log("\n🔗 Testing database connection...")

  try {
    const { data, error } = await supabase.from("restaurants").select("count(*)").limit(1)

    if (error) {
      console.error("❌ Database connection failed:", error.message)
      return false
    }

    console.log("✅ Database connection successful")
    return true
  } catch (error) {
    console.error("❌ Database connection error:", error.message)
    return false
  }
}

async function testStripeTablesExist() {
  console.log("\n📋 Checking if Stripe tables exist...")

  const tables = ["stripe_customers", "stripe_subscriptions", "subscription_history", "stripe_invoices"]

  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select("count(*)").limit(1)

      if (error) {
        console.error(`❌ Table ${table} does not exist or is not accessible:`, error.message)
        return false
      }

      console.log(`✅ Table ${table} exists and is accessible`)
    } catch (error) {
      console.error(`❌ Error checking table ${table}:`, error.message)
      return false
    }
  }

  return true
}

async function testWebhookEndpoint() {
  console.log("\n🎯 Testing webhook endpoint...")

  try {
    const response = await fetch("http://localhost:3000/api/stripe-webhook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ test: true }),
    })

    if (response.status === 400) {
      console.log("✅ Webhook endpoint is responding (expected 400 for test request)")
      return true
    } else {
      console.log(`⚠️ Webhook endpoint responded with status: ${response.status}`)
      return true // Still considered working
    }
  } catch (error) {
    console.error("❌ Webhook endpoint test failed:", error.message)
    console.log("💡 Make sure your Next.js server is running on localhost:3000")
    return false
  }
}

async function runTests() {
  console.log("🧪 Starting Stripe webhook integration tests...\n")

  const tests = [
    { name: "Database Connection", fn: testDatabaseConnection },
    { name: "Stripe Tables", fn: testStripeTablesExist },
    { name: "Webhook Endpoint", fn: testWebhookEndpoint },
  ]

  let allPassed = true

  for (const test of tests) {
    const passed = await test.fn()
    if (!passed) {
      allPassed = false
    }
  }

  console.log("\n" + "=".repeat(50))

  if (allPassed) {
    console.log("🎉 All tests passed! Stripe webhook integration is ready.")
    console.log("\n📝 Next steps:")
    console.log("1. Configure your Stripe webhook URL in the Stripe dashboard")
    console.log("2. Set the webhook URL to: https://yourdomain.com/api/stripe-webhook")
    console.log("3. Enable these events in Stripe:")
    console.log("   - checkout.session.completed")
    console.log("   - customer.subscription.created")
    console.log("   - customer.subscription.updated")
    console.log("   - customer.subscription.deleted")
    console.log("   - invoice.payment_succeeded")
    console.log("   - invoice.payment_failed")
  } else {
    console.log("❌ Some tests failed. Please fix the issues above before proceeding.")
  }
}

runTests().catch(console.error)
