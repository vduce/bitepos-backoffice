interface EmailOptions {
  to: string
  subject: string
  html: string
}

export async function oneSignalEmail({ to, subject, html }: EmailOptions) {
  // Check if OneSignal is configured - try multiple environment variable names
  const appId = process.env.ONESIGNAL_APP_ID || process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
  const restApiKey = process.env.ONESIGNAL_REST_API_KEY || process.env.ONESIGNAL_API_KEY
  const fromEmail = process.env.ONESIGNAL_FROM_EMAIL || "noreply@bitepos.com"

  console.log("OneSignal Email Configuration Check:")
  console.log("App ID:", appId ? "✓ Present" : "✗ Missing")
  console.log("API Key:", restApiKey ? "✓ Present" : "✗ Missing")
  console.log("From Email:", fromEmail)

  if (!appId || !restApiKey) {
    console.error("OneSignal email service not configured properly")
    return { success: false, error: "OneSignal not configured - missing app ID or API key" }
  }

  try {
    console.log("Sending email via OneSignal...")
    console.log("To:", to)
    console.log("Subject:", subject)

    const payload = {
      app_id: appId,
      include_email_tokens: [to],
      email_subject: subject,
      email_body: html,
      email_from_name: "BitePOS Restaurant System",
      email_from_address: fromEmail,
    }

    console.log("OneSignal payload:", JSON.stringify(payload, null, 2))

    const response = await fetch(`https://onesignal.com/api/v1/notifications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${restApiKey}`,
      },
      body: JSON.stringify(payload),
    })

    console.log("OneSignal response status:", response.status)
    console.log("OneSignal response headers:", Object.fromEntries(response.headers.entries()))

    const responseText = await response.text()
    console.log("OneSignal response body:", responseText)

    if (!response.ok) {
      console.error("OneSignal API error:", responseText)
      return {
        success: false,
        error: `OneSignal API error: ${response.status} - ${responseText}`,
        status: response.status,
        details: responseText,
      }
    }

    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      console.error("Failed to parse OneSignal response:", parseError)
      return { success: false, error: "Invalid response from OneSignal" }
    }

    console.log("OneSignal success response:", data)
    return { success: true, data }
  } catch (error) {
    console.error("OneSignal email error:", error)
    return {
      success: false,
      error: `Email service error: ${error instanceof Error ? error.message : "Unknown error"}`,
      details: error instanceof Error ? error.stack : undefined,
    }
  }
}

// Email templates
export const emailTemplates = {
  verification: (verificationUrl: string, restaurantName = "BitePOS") => ({
    subject: `Verify your email - ${restaurantName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to ${restaurantName}!</h2>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0;">
          Verify Email
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">
          If you didn't create an account, you can safely ignore this email.
        </p>
      </div>
    `,
  }),

  welcome: (userName: string, restaurantName = "BitePOS") => ({
    subject: `Welcome to ${restaurantName}!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to ${restaurantName}, ${userName}!</h2>
        <p>Your email has been verified successfully. You can now access all features of your restaurant management system.</p>
        <p>Get started by:</p>
        <ul>
          <li>Setting up your restaurant profile</li>
          <li>Adding your menu items</li>
          <li>Configuring your settings</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"}/dashboard" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0;">
          Go to Dashboard
        </a>
        <p>If you have any questions, feel free to contact our support team.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">
          Thank you for choosing ${restaurantName}!
        </p>
      </div>
    `,
  }),

  passwordReset: (resetUrl: string, restaurantName = "BitePOS") => ({
    subject: `Reset your password - ${restaurantName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Reset Your Password</h2>
        <p>You requested to reset your password for your ${restaurantName} account.</p>
        <p>Click the button below to reset your password:</p>
        <a href="${resetUrl}" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0;">
          Reset Password
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${resetUrl}</p>
        <p>This link will expire in 1 hour.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">
          If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  }),
}
