import { NextResponse } from "next/server"

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

  if (!siteUrl) {
    return NextResponse.json(
      {
        error: "NEXT_PUBLIC_SITE_URL not configured",
        status: "error",
      },
      { status: 400 },
    )
  }

  try {
    // Parse the URL to get domain info
    const url = new URL(siteUrl)
    const domain = url.hostname

    // Basic SSL check information
    const sslInfo = {
      domain,
      protocol: url.protocol,
      port: url.port || (url.protocol === "https:" ? "443" : "80"),
      configuredUrl: siteUrl,
      timestamp: new Date().toISOString(),
    }

    // Try to fetch the domain to check if it's accessible
    try {
      const response = await fetch(siteUrl, {
        method: "HEAD",
        timeout: 10000,
      })

      return NextResponse.json({
        ...sslInfo,
        status: "accessible",
        httpStatus: response.status,
        headers: {
          server: response.headers.get("server"),
          contentType: response.headers.get("content-type"),
        },
      })
    } catch (fetchError) {
      return NextResponse.json({
        ...sslInfo,
        status: "not_accessible",
        error: fetchError instanceof Error ? fetchError.message : "Unknown fetch error",
        troubleshooting: {
          dnsCheck: `Check if ${domain} resolves correctly`,
          sslCheck: `Verify SSL certificate for ${domain}`,
          firewallCheck: "Check if firewall is blocking requests",
          provisioningCheck: "SSL certificates can take up to 24 hours to provision",
        },
      })
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid NEXT_PUBLIC_SITE_URL format",
        details: error instanceof Error ? error.message : "Unknown error",
        status: "error",
      },
      { status: 400 },
    )
  }
}
