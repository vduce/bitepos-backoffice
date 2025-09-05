import { type NextRequest, NextResponse } from "next/server"
import { oneSignalEmail } from "@/lib/onesignal-email"
import { createClient } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    console.log("=== Email Verification API Called ===")
    console.log("Token received:", token)

    if (!token) {
      return NextResponse.json({ success: false, error: "Verification token is required" }, { status: 400 })
    }

    // Verify the token
    const tokenData = oneSignalEmail.verifyToken(token)
    console.log("Token verification result:", tokenData)

    if (!tokenData.valid) {
      return NextResponse.json({ success: false, error: "Invalid or expired verification token" }, { status: 400 })
    }

    const supabase = createClient()

    // Check if verification record exists
    const { data: verificationRecord, error: fetchError } = await supabase
      .from("email_verifications")
      .select("*")
      .eq("email", tokenData.email)
      .eq("verification_token", token)
      .single()

    if (fetchError || !verificationRecord) {
      console.error("Verification record not found:", fetchError)
      return NextResponse.json({ success: false, error: "Verification record not found" }, { status: 404 })
    }

    if (verificationRecord.verified) {
      return NextResponse.json({ success: true, message: "Email already verified", email: tokenData.email })
    }

    // Update verification status
    const { error: updateError } = await supabase
      .from("email_verifications")
      .update({ verified: true, verified_at: new Date().toISOString() })
      .eq("id", verificationRecord.id)

    if (updateError) {
      console.error("Failed to update verification status:", updateError)
      return NextResponse.json({ success: false, error: "Failed to update verification status" }, { status: 500 })
    }

    // Update user's email_verified status
    const { error: userUpdateError } = await supabase
      .from("users")
      .update({ email_verified: true })
      .eq("id", verificationRecord.user_id)

    if (userUpdateError) {
      console.error("Failed to update user verification status:", userUpdateError)
      return NextResponse.json({ success: false, error: "Failed to update user status" }, { status: 500 })
    }

    console.log("Email verification successful for:", tokenData.email)
    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
      email: tokenData.email,
    })
  } catch (error) {
    console.error("Email verification error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
