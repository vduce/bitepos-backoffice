const fetch = require("node-fetch")

// Test webhook endpoint
const WEBHOOK_URL = "http://localhost:3000/api/stripe-webhook"

// Sample webhook payloads for testing
const samplePayloads = {
  "checkout.session.completed": {
    id: "evt_test_webhook",
    object: "event",
    api_version: "2024-06-20",
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: "cs_test_123456789",
        object: "checkout.session",
        customer: "cus_test_123456789",
        subscription: "sub_test_123456789",
        mode: "subscription",
        status: "complete",
        metadata: {
          restaurant_id: "550e8400-e29b-41d4-a716-446655440000",
          plan_name: "standard",
          billing_cycle: "monthly",
        },
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: {
      id: "req_test_123456789",
      idempotency_key: null,
    },
    type: "checkout.session.completed",
  },

  "customer.subscription.created": {
    id: "evt_test_webhook_2",
    object: "event",
    api_version: "2024-06-20",
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: "sub_test_123456789",
        object: "subscription",
        customer: "cus_test_123456789",
        status: "active",
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
        cancel_at_period_end: false,
        canceled_at: null,
        items: {
          object: "list",
          data: [
            {
              id: "si_test_123456789",
              object: "subscription_item",
              price: {
                id: "price_test_standard_monthly",
                object: "price",
                unit_amount: 2900, // €29.00
                currency: "eur",
                recurring: {
                  interval: "month",
                },
              },
              quantity: 1,
            },
          ],
        },
        metadata: {
          restaurant_id: "550e8400-e29b-41d4-a716-446655440000",
          plan_name: "standard",
          billing_cycle: "monthly",
        },
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: {
      id: "req_test_123456790",
      idempotency_key: null,
    },
    type: "customer.subscription.created",
  },
}

async function testWebhook(eventType, payload) {
  console.log(`\n🧪 Testing ${eventType} webhook...`)

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "stripe-signature": "test_signature_" + Date.now(),
      },
      body: JSON.stringify(payload),
    })

    const result = await response.text()

    console.log(`Status: ${response.status}`)
    console.log(`Response: ${result}`)

    if (response.ok) {
      console.log(`✅ ${eventType} test passed`)
    } else {
      console.log(`❌ ${eventType} test failed`)
    }
  } catch (error) {
    console.error(`❌ ${eventType} test error:`, error.message)
  }
}

async function runTests() {
  console.log("🚀 Starting Stripe webhook tests...")

  // Test connectivity
  console.log("\n📡 Testing webhook connectivity...")
  try {
    const response = await fetch(WEBHOOK_URL.replace("/stripe-webhook", "/test-webhook"), {
      method: "GET",
    })

    if (response.ok) {
      console.log("✅ Webhook endpoint is accessible")
    } else {
      console.log("❌ Webhook endpoint is not accessible")
      return
    }
  } catch (error) {
    console.error("❌ Cannot reach webhook endpoint:", error.message)
    return
  }

  // Test each webhook type
  for (const [eventType, payload] of Object.entries(samplePayloads)) {
    await testWebhook(eventType, payload)
    await new Promise((resolve) => setTimeout(resolve, 1000)) // Wait 1 second between tests
  }

  console.log("\n🏁 Webhook tests completed!")
  console.log("\n📋 Next steps:")
  console.log("1. Check your database for new subscription records")
  console.log("2. Run: scripts/127-verify-subscription-storage.sql")
  console.log("3. Check server logs for detailed webhook processing info")
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests()
}

module.exports = { testWebhook, samplePayloads }
