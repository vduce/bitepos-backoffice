const fetch = require("node-fetch")

// Test OneSignal API with different header combinations
async function testOneSignalAPI() {
  const appId = process.env.ONESIGNAL_APP_ID
  const restApiKey = process.env.ONESIGNAL_REST_API_KEY

  console.log("=== OneSignal API Test ===")
  console.log("App ID:", appId)
  console.log("REST API Key:", restApiKey)
  console.log("REST API Key length:", restApiKey?.length)

  if (!appId || !restApiKey) {
    console.error("❌ Missing OneSignal credentials")
    return
  }

  // Test different header combinations
  const headerCombinations = [
    {
      name: "Basic with standard headers",
      headers: {
        Authorization: `Basic ${restApiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
    {
      name: "Basic with User-Agent",
      headers: {
        Authorization: `Basic ${restApiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "BitePOS/1.0",
      },
    },
    {
      name: "Bearer token",
      headers: {
        Authorization: `Bearer ${restApiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
  ]

  for (const combo of headerCombinations) {
    console.log(`\n--- Testing: ${combo.name} ---`)

    try {
      const response = await fetch(`https://onesignal.com/api/v1/apps/${appId}`, {
        method: "GET",
        headers: combo.headers,
      })

      const result = await response.json()
      console.log("Status:", response.status)
      console.log("Response Body:", JSON.stringify(result, null, 2))

      if (response.ok) {
        console.log("✅ SUCCESS! This header combination works")
        console.log("App Name:", result.name)
        return combo.headers
      } else {
        console.log("❌ FAILED!", result.errors?.[0] || result.error)
      }
    } catch (error) {
      console.log("❌ ERROR:", error.message)
    }
  }

  console.log("\n❌ No working header combination found")
  return null
}

// Run the test
testOneSignalAPI().then((workingHeaders) => {
  if (workingHeaders) {
    console.log("\n🎉 Use these headers for OneSignal API calls:")
    console.log(JSON.stringify(workingHeaders, null, 2))
  }
})
