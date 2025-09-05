import { NextResponse } from "next/server"

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  const diagnostics = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    configuration: {
      siteUrl: {
        configured: !!siteUrl,
        value: siteUrl || "NOT_SET",
        isHttps: siteUrl?.startsWith("https://") || false,
        domain: siteUrl ? new URL(siteUrl).hostname : "N/A",
      },
      supabase: {
        configured: !!supabaseUrl,
        url: supabaseUrl || "NOT_SET",
        anonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      },
      stripe: {
        configured: !!process.env.STRIPE_SECRET_KEY,
        webhookSecret: !!process.env.STRIPE_WEBHOOK_SECRET,
      },
    },
    commonIssues: {
      sslCertificateProvisioning: "SSL certificates can take 24-48 hours to provision after domain setup",
      dnsPropagatation: "DNS changes can take up to 48 hours to propagate globally",
      domainVerification: "Ensure domain ownership is verified with your hosting provider",
      httpsRedirect: "Make sure HTTPS redirect is enabled in your hosting settings",
    },
    troubleshootingSteps: [
      "1. Verify domain DNS records point to your hosting provider",
      "2. Check domain verification status in hosting dashboard",
      "3. Wait for SSL certificate provisioning (up to 24 hours)",
      "4. Test domain accessibility with curl or online tools",
      "5. Check hosting provider's SSL/TLS settings",
      "6. Ensure NEXT_PUBLIC_SITE_URL matches your actual domain",
    ],
  }

  return NextResponse.json(diagnostics)
}
