"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function GalleryRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    // This page should be handled by middleware, but just in case
    router.replace("/r/indefusion/gallery")
  }, [router])

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
        <p>Loading gallery...</p>
      </div>
    </div>
  )
}
