// Test script to verify OneSignal API key format
const testOneSignalAPI = async () => {
  const appId = "7b4b73c8-4551-4b3a-b261-289e275c38dd"
  const restApiKey = "ggy2bjmscuw4mygbaimnz7woy"

  console.log("Testing OneSignal API...")
  console.log("App ID:", appId)
  console.log("REST API Key:", restApiKey)

  try {
    // Test 1: Basic authorization with REST API key
    console.log("\n=== Test 1: Basic Authorization ===")
    const response1 = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${restApiKey}`,
      },
      body: JSON.stringify({
        app_id: appId,
        contents: { en: "Test email" },
        headings: { en: "Test Subject" },
        email_subject: "Test Subject",
        email_body: "<h1>Test Email</h1>",
        email_from_name: "BitePOS",
        email_from_address: "info@bitepos.vduce.com",
        include_email_tokens: ["test@example.com"],
        channel_for_external_user_ids: "email",
      }),
    })

    const result1 = await response1.json()
    console.log("Response 1 Status:", response1.status)
    console.log("Response 1 Body:", JSON.stringify(result1, null, 2))

    // Test 2: Try with Bearer token format
    console.log("\n=== Test 2: Bearer Authorization ===")
    const response2 = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${restApiKey}`,
      },
      body: JSON.stringify({
        app_id: appId,
        contents: { en: "Test email" },
        headings: { en: "Test Subject" },
        email_subject: "Test Subject",
        email_body: "<h1>Test Email</h1>",
        email_from_name: "BitePOS",
        email_from_address: "info@bitepos.vduce.com",
        include_email_tokens: ["test@example.com"],
        channel_for_external_user_ids: "email",
      }),
    })

    const result2 = await response2.json()
    console.log("Response 2 Status:", response2.status)
    console.log("Response 2 Body:", JSON.stringify(result2, null, 2))

    // Test 3: Check app info to verify API key works
    console.log("\n=== Test 3: Get App Info ===")
    const response3 = await fetch(`https://onesignal.com/api/v1/apps/${appId}`, {
      method: "GET",
      headers: {
        Authorization: `Basic ${restApiKey}`,
      },
    })

    const result3 = await response3.json()
    console.log("Response 3 Status:", response3.status)
    console.log("Response 3 Body:", JSON.stringify(result3, null, 2))
  } catch (error) {
    console.error("Test error:", error)
  }
}

testOneSignalAPI()
