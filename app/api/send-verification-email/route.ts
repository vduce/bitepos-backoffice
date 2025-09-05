import { type NextRequest, NextResponse } from "next/server"
import { oneSignalEmail } from "@/lib/onesignal-email"
import { createClient } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const { email, userId } = await request.json()

    console.log("=== Send Verification Email API ===")
    console.log("Email:", email)
    console.log("User ID:", userId)

    if (!email || !userId) {
      return NextResponse.json({ error: "Email and userId are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Generate verification token
    const verificationToken = oneSignalEmail.generateVerificationToken(email)
    console.log("Generated verification token:", verificationToken)

    // Store verification record in database
    const { error: insertError } = await supabase.from("email_verifications").insert({
      user_id: userId,
      email: email,
      verification_token: verificationToken,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      verified: false,
    })

    if (insertError) {
      console.error("Failed to store verification record:", insertError)
      return NextResponse.json({ error: "Failed to create verification record" }, { status: 500 })
    }

    // Create verification URL with proper domain
    const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/verify-email?token=${verificationToken}`
    console.log("Verification URL:", verificationUrl)

    // Generate email content
    const { htmlContent, textContent } = oneSignalEmail.generateVerificationEmail(email, verificationUrl)

    // Send email via OneSignal
    const emailResult = await oneSignalEmail.sendEmail({
      to: email,
      subject: "Verify Your Email Address - BitePOS",
      htmlContent,
      textContent,
    })

    if (!emailResult.success) {
      console.error("Failed to send email:", emailResult.error)
      return NextResponse.json({ error: emailResult.error }, { status: 500 })
    }

    console.log("✅ Verification email sent successfully")
    return NextResponse.json({
      success: true,
      message: "Verification email sent successfully",
    })
  } catch (error) {
    console.error("Send verification email error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
