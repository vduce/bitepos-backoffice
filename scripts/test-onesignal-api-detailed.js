// Detailed test script to find the correct OneSignal API key format
const testOneSignalAPIDetailed = async () => {
  const appId = "7b4b73c8-4551-4b3a-b261-289e275c38dd"
  const restApiKey = "ggy2bjmscuw4mygbaimnz7woy"

  console.log("=== OneSignal API Key Format Testing ===")
  console.log("App ID:", appId)
  console.log("REST API Key:", restApiKey)
  console.log("Key Length:", restApiKey.length)

  // Test different authorization formats
  const authFormats = [
    { name: "Basic (current)", value: `Basic ${restApiKey}` },
    { name: "Bearer", value: `Bearer ${restApiKey}` },
    { name: "Basic Base64", value: `Basic ${Buffer.from(restApiKey).toString("base64")}` },
    { name: "Basic with colon", value: `Basic ${Buffer.from(restApiKey + ":").toString("base64")}` },
    { name: "Direct key", value: restApiKey },
  ]

  for (const auth of authFormats) {
    console.log(`\n=== Testing: ${auth.name} ===`)
    console.log("Authorization header:", auth.value.substring(0, 30) + "...")

    try {
      const response = await fetch(`https://onesignal.com/api/v1/apps/${appId}`, {
        method: "GET",
        headers: {
          Authorization: auth.value,
        },
      })

      const result = await response.json()
      console.log(`Status: ${response.status}`)

      if (response.ok) {
        console.log("✅ SUCCESS! This format works!")
        console.log("App name:", result.name)
        console.log("App type:", result.apns_env)
        break
      } else {
        console.log("❌ Failed")
        console.log("Error:", result.errors?.[0] || result.error || "Unknown error")
      }
    } catch (error) {
      console.log("❌ Request failed:", error.message)
    }
  }

  // Also test if this is actually a User Auth Key instead of REST API Key
  console.log("\n=== Testing if this might be a User Auth Key ===")
  try {
    const response = await fetch("https://onesignal.com/api/v1/apps", {
      method: "GET",
      headers: {
        Authorization: `Basic ${restApiKey}`,
      },
    })

    const result = await response.json()
    console.log("User apps endpoint status:", response.status)

    if (response.ok) {
      console.log("✅ This might be a User Auth Key - you can see apps:", result.length)
    } else {
      console.log("❌ Not a User Auth Key either")
      console.log("Error:", result.errors?.[0] || result.error)
    }
  } catch (error) {
    console.log("❌ User auth test failed:", error.message)
  }
}

testOneSignalAPIDetailed()
