"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle, Clock, RefreshCw } from "lucide-react"

interface SSLStatus {
  domain?: string
  status: "accessible" | "not_accessible" | "error"
  error?: string
  httpStatus?: number
  troubleshooting?: {
    dnsCheck: string
    sslCheck: string
    firewallCheck: string
    provisioningCheck: string
  }
}

export function SSLStatusChecker() {
  const [sslStatus, setSSLStatus] = useState<SSLStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkSSLStatus = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ssl-check")
      const data = await response.json()
      setSSLStatus(data)
      setLastChecked(new Date())
    } catch (error) {
      setSSLStatus({
        status: "error",
        error: "Failed to check SSL status",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkSSLStatus()
  }, [])

  const getStatusIcon = () => {
    if (loading) return <RefreshCw className="h-4 w-4 animate-spin" />

    switch (sslStatus?.status) {
      case "accessible":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "not_accessible":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = () => {
    switch (sslStatus?.status) {
      case "accessible":
        return (
          <Badge variant="default" className="bg-green-500">
            SSL Active
          </Badge>
        )
      case "not_accessible":
        return <Badge variant="secondary">SSL Provisioning</Badge>
      case "error":
        return <Badge variant="destructive">SSL Error</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          SSL Certificate Status
        </CardTitle>
        <CardDescription>Check the SSL certificate status for your domain</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Domain: {sslStatus?.domain || "Not configured"}</p>
            {lastChecked && (
              <p className="text-sm text-muted-foreground">Last checked: {lastChecked.toLocaleString()}</p>
            )}
          </div>
          {getStatusBadge()}
        </div>

        {sslStatus?.status === "accessible" && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800 text-sm">✅ SSL certificate is active and domain is accessible</p>
          </div>
        )}

        {sslStatus?.status === "not_accessible" && sslStatus.troubleshooting && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-yellow-800 text-sm font-medium mb-2">SSL Certificate Provisioning in Progress</p>
            <ul className="text-yellow-700 text-sm space-y-1">
              <li>• {sslStatus.troubleshooting.provisioningCheck}</li>
              <li>• {sslStatus.troubleshooting.dnsCheck}</li>
              <li>• {sslStatus.troubleshooting.sslCheck}</li>
            </ul>
          </div>
        )}

        {sslStatus?.error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">
              <strong>Error:</strong> {sslStatus.error}
            </p>
          </div>
        )}

        <Button onClick={checkSSLStatus} disabled={loading} variant="outline" className="w-full bg-transparent">
          {loading ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Check SSL Status
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
