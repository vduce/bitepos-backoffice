import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Define the restaurant subdomain you want to show on the root domain
  const RESTAURANT_SUBDOMAIN = "indefusion"

  // Don't redirect API routes, static files, or admin/dashboard routes
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/subscription") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/chef") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/tables") ||
    pathname.startsWith("/analytics") ||
    pathname.startsWith("/reservations") ||
    pathname.startsWith("/blog-management") ||
    pathname.startsWith("/menu-management") ||
    pathname.startsWith("/gallery-management") ||
    pathname.startsWith("/menu/") || // This covers /menu/[restaurantId] for management
    pathname.startsWith("/setup") ||
    pathname.startsWith("/unauthorized") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/staff-login") ||
    pathname.startsWith("/staff-dashboard") ||
    pathname.startsWith("/chef-dashboard") ||
    pathname.startsWith("/demo-restaurant") ||
    pathname.startsWith("/platform") ||
    pathname.startsWith("/features") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/r/") ||
    pathname.startsWith("/m/") ||
    pathname.startsWith("/ssl-diagnostics") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  // Redirect root domain to restaurant website
  if (pathname === "/") {
    return NextResponse.rewrite(new URL(`/r/${RESTAURANT_SUBDOMAIN}`, request.url))
  }

  // Redirect restaurant paths to the restaurant website with clean URLs
  const restaurantPaths = ["/menu", "/about", "/contact", "/gallery", "/blog"] // Added /blog here
  if (restaurantPaths.some((path) => pathname.startsWith(path) && !pathname.startsWith("/menu/"))) {
    return NextResponse.rewrite(new URL(`/r/${RESTAURANT_SUBDOMAIN}${pathname}`, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
