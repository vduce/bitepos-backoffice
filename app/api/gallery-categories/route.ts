import { createClient } from "@/lib/supabase"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createClient()

    const { data: categories, error } = await supabase
      .from("gallery_categories")
      .select("*")
      .order("name", { ascending: true })

    if (error) {
      console.error("Error fetching gallery categories:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, categories })
  } catch (error) {
    console.error("Gallery categories API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
