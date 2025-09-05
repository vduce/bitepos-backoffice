import { SSLStatusChecker } from "@/components/ssl-status-checker"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Info, CheckCircle } from "lucide-react"

export default function SSLDiagnosticsPage() {
  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">SSL Certificate Diagnostics</h1>
        <p className="text-muted-foreground mt-2">Diagnose and troubleshoot SSL certificate issues for your domain</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <SSLStatusChecker />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              Common SSL Issues
            </CardTitle>
            <CardDescription>Understanding SSL certificate provisioning</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Certificate Provisioning</p>
                  <p className="text-sm text-muted-foreground">
                    SSL certificates can take 24-48 hours to provision after adding a domain
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">DNS Propagation</p>
                  <p className="text-sm text-muted-foreground">
                    DNS changes can take up to 48 hours to propagate globally
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Domain Verification</p>
                  <p className="text-sm text-muted-foreground">
                    Ensure your domain ownership is verified with your hosting provider
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Troubleshooting Steps</CardTitle>
          <CardDescription>Follow these steps to resolve SSL certificate issues</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Verify your domain DNS records point to your hosting provider</li>
            <li>Check domain verification status in your hosting dashboard</li>
            <li>Wait for SSL certificate provisioning (up to 24-48 hours)</li>
            <li>Test domain accessibility using online SSL checker tools</li>
            <li>Ensure HTTPS redirect is enabled in hosting settings</li>
            <li>Verify NEXT_PUBLIC_SITE_URL matches your actual domain</li>
            <li>Check for any firewall or security settings blocking SSL</li>
            <li>Contact your hosting provider if issues persist after 48 hours</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
