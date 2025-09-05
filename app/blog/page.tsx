"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function BlogRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to the restaurant blog page
    router.replace("/r/indefusion/blog")
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto mb-4"></div>
        <p className="text-white">Redirecting to blog...</p>
      </div>
    </div>
  )
}
