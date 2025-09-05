// Node.js script to sync existing Stripe subscription data to database
// Run this script to pull existing subscription data from Stripe and save to database

const { createClient } = require("@supabase/supabase-js")

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase environment variables")
  console.log("Required variables:")
  console.log("- NEXT_PUBLIC_SUPABASE_URL")
  console.log("- SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Initialize Stripe (only if we have the key)
let stripe = null
if (process.env.STRIPE_SECRET_KEY) {
  const Stripe = require("stripe")
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-06-20",
  })
} else {
  console.error("Missing STRIPE_SECRET_KEY environment variable")
  process.exit(1)
}

async function syncStripeData() {
  try {
    console.log("=== Starting Stripe Data Sync ===")

    // First, let's check what restaurants exist
    const { data: restaurants, error: restaurantsError } = await supabase.from("restaurants").select("*")

    if (restaurantsError) {
      console.error("Error fetching restaurants:", restaurantsError)
      return
    }

    console.log(`Found ${restaurants.length} restaurants in database`)

    // Filter restaurants that have Stripe data
    const restaurantsWithStripe = restaurants.filter((r) => r.stripe_customer_id || r.stripe_subscription_id)

    console.log(`Found ${restaurantsWithStripe.length} restaurants with Stripe data`)

    if (restaurantsWithStripe.length === 0) {
      console.log("No restaurants with Stripe data found. Checking all Stripe customers...")

      // Get all Stripe customers and try to match them
      const customers = await stripe.customers.list({ limit: 100 })
      console.log(`Found ${customers.data.length} customers in Stripe`)

      for (const customer of customers.data) {
        console.log(`Customer: ${customer.id} - ${customer.email} - ${customer.name}`)

        // Try to find matching restaurant by email
        const { data: matchingRestaurant } = await supabase
          .from("restaurants")
          .select("*")
          .eq("email", customer.email)
          .single()

        if (matchingRestaurant) {
          console.log(`Found matching restaurant: ${matchingRestaurant.name}`)

          // Update restaurant with Stripe customer ID
          await supabase
            .from("restaurants")
            .update({
              stripe_customer_id: customer.id,
              updated_at: new Date().toISOString(),
            })
            .eq("id", matchingRestaurant.id)

          // Save customer data
          await supabase.from("stripe_customers").upsert(
            {
              restaurant_id: matchingRestaurant.id,
              stripe_customer_id: customer.id,
              email: customer.email || matchingRestaurant.email,
              name: customer.name || matchingRestaurant.name,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "stripe_customer_id",
              ignoreDuplicates: false,
            },
          )

          console.log("✓ Customer data synced")

          // Check for subscriptions
          const subscriptions = await stripe.subscriptions.list({
            customer: customer.id,
            limit: 10,
          })

          for (const subscription of subscriptions.data) {
            await syncSubscription(subscription, matchingRestaurant.id)
          }

          // Check for invoices
          const invoices = await stripe.invoices.list({
            customer: customer.id,
            limit: 10,
          })

          for (const invoice of invoices.data) {
            await syncInvoice(invoice, matchingRestaurant.id)
          }
        }
      }
      return
    }

    // Process restaurants that already have Stripe data
    for (const restaurant of restaurantsWithStripe) {
      console.log(`\n--- Processing ${restaurant.name} ---`)

      // Sync customer data
      if (restaurant.stripe_customer_id) {
        try {
          const customer = await stripe.customers.retrieve(restaurant.stripe_customer_id)

          const customerData = {
            restaurant_id: restaurant.id,
            stripe_customer_id: customer.id,
            email: customer.email || restaurant.email,
            name: customer.name || restaurant.name,
            updated_at: new Date().toISOString(),
          }

          const { error: customerError } = await supabase.from("stripe_customers").upsert(customerData, {
            onConflict: "stripe_customer_id",
            ignoreDuplicates: false,
          })

          if (customerError) {
            console.error("Error saving customer:", customerError)
          } else {
            console.log("✓ Customer data synced")
          }
        } catch (error) {
          console.error("Error fetching customer from Stripe:", error.message)
        }
      }

      // Sync subscription data
      if (restaurant.stripe_subscription_id) {
        try {
          const subscription = await stripe.subscriptions.retrieve(restaurant.stripe_subscription_id)
          await syncSubscription(subscription, restaurant.id)
        } catch (error) {
          console.error("Error fetching subscription from Stripe:", error.message)
        }
      }

      // Sync recent invoices
      if (restaurant.stripe_customer_id) {
        try {
          const invoices = await stripe.invoices.list({
            customer: restaurant.stripe_customer_id,
            limit: 10,
          })

          for (const invoice of invoices.data) {
            await syncInvoice(invoice, restaurant.id)
          }

          console.log(`✓ Synced ${invoices.data.length} invoices`)
        } catch (error) {
          console.error("Error fetching invoices from Stripe:", error.message)
        }
      }
    }

    console.log("\n=== Stripe Data Sync Completed ===")

    // Show summary
    const { data: customerCount } = await supabase.from("stripe_customers").select("id", { count: "exact" })
    const { data: subscriptionCount } = await supabase.from("stripe_subscriptions").select("id", { count: "exact" })
    const { data: invoiceCount } = await supabase.from("stripe_invoices").select("id", { count: "exact" })
    const { data: historyCount } = await supabase.from("subscription_history").select("id", { count: "exact" })

    console.log("\n=== Summary ===")
    console.log(`Customers: ${customerCount?.length || 0}`)
    console.log(`Subscriptions: ${subscriptionCount?.length || 0}`)
    console.log(`Invoices: ${invoiceCount?.length || 0}`)
    console.log(`History entries: ${historyCount?.length || 0}`)
  } catch (error) {
    console.error("Error in sync process:", error)
  }
}

async function syncSubscription(subscription, restaurantId) {
  try {
    // Get plan details from price
    const priceId = subscription.items.data[0]?.price?.id
    const planMapping = {
      [process.env.STRIPE_STANDARD_MONTHLY_PRICE_ID]: "standard",
      [process.env.STRIPE_STANDARD_YEARLY_PRICE_ID]: "standard",
      [process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID]: "premium",
      [process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID]: "premium",
    }

    const planName = planMapping[priceId] || "standard"
    const billingCycle = subscription.items.data[0]?.price?.recurring?.interval === "year" ? "yearly" : "monthly"
    const amount = (subscription.items.data[0]?.price?.unit_amount || 0) / 100

    const subscriptionData = {
      restaurant_id: restaurantId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      plan_name: planName,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      billing_cycle: billingCycle,
      amount: amount,
      currency: subscription.items.data[0]?.price?.currency?.toUpperCase() || "EUR",
      price_id: priceId,
      quantity: subscription.items.data[0]?.quantity || 1,
      cancel_at_period_end: subscription.cancel_at_period_end,
      canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    }

    const { error: subscriptionError } = await supabase.from("stripe_subscriptions").upsert(subscriptionData, {
      onConflict: "stripe_subscription_id",
      ignoreDuplicates: false,
    })

    if (subscriptionError) {
      console.error("Error saving subscription:", subscriptionError)
    } else {
      console.log("✓ Subscription data synced")
    }

    // Update restaurant data
    const { error: restaurantError } = await supabase
      .from("restaurants")
      .update({
        subscription_plan: planName,
        subscription_status: subscription.status,
        subscription_expires_at: new Date(subscription.current_period_end * 1000).toISOString(),
        billing_cycle: billingCycle,
        stripe_subscription_id: subscription.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurantId)

    if (restaurantError) {
      console.error("Error updating restaurant:", restaurantError)
    } else {
      console.log("✓ Restaurant data updated")
    }

    // Add to subscription history if not exists
    const { data: existingHistory } = await supabase
      .from("subscription_history")
      .select("id")
      .eq("restaurant_id", restaurantId)
      .eq("stripe_subscription_id", subscription.id)
      .single()

    if (!existingHistory) {
      const { error: historyError } = await supabase.from("subscription_history").insert({
        restaurant_id: restaurantId,
        from_plan: null,
        to_plan: planName,
        action: "synced",
        stripe_subscription_id: subscription.id,
        amount: amount,
        currency: subscription.items.data[0]?.price?.currency?.toUpperCase() || "EUR",
        billing_cycle: billingCycle,
        created_at: new Date(subscription.created * 1000).toISOString(),
      })

      if (historyError) {
        console.error("Error saving subscription history:", historyError)
      } else {
        console.log("✓ Subscription history created")
      }
    }
  } catch (error) {
    console.error("Error syncing subscription:", error)
  }
}

async function syncInvoice(invoice, restaurantId) {
  try {
    const invoiceData = {
      restaurant_id: restaurantId,
      stripe_invoice_id: invoice.id,
      stripe_subscription_id: invoice.subscription || null,
      stripe_customer_id: invoice.customer,
      amount_paid: (invoice.amount_paid || 0) / 100,
      currency: invoice.currency?.toUpperCase() || "EUR",
      status: invoice.status || "draft",
      invoice_pdf: invoice.invoice_pdf || null,
      paid_at: invoice.status_transitions?.paid_at
        ? new Date(invoice.status_transitions.paid_at * 1000).toISOString()
        : null,
      created_at: new Date(invoice.created * 1000).toISOString(),
    }

    const { error: invoiceError } = await supabase.from("stripe_invoices").upsert(invoiceData, {
      onConflict: "stripe_invoice_id",
      ignoreDuplicates: false,
    })

    if (invoiceError) {
      console.error("Error saving invoice:", invoiceError)
    }
  } catch (error) {
    console.error("Error syncing invoice:", error)
  }
}

// Run the sync
syncStripeData()
  .then(() => {
    console.log("Sync completed")
    process.exit(0)
  })
  .catch((error) => {
    console.error("Sync failed:", error)
    process.exit(1)
  })
