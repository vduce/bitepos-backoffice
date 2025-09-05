"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Database, Settings, Users, Menu } from "lucide-react"

export function DemoMode() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">GastroHub - Restaurant Management System</CardTitle>
            <CardDescription>Demo Mode - Supabase Configuration Required</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <Database className="h-4 w-4" />
              <AlertDescription>
                This is a demo preview of GastroHub. To use the full system, please configure your Supabase database.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Menu className="h-5 w-5" />
                    Menu Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Manage your food and bar menus with German allergen compliance
                  </p>
                  <Button variant="outline" disabled>
                    View Demo
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="h-5 w-5" />
                    Staff Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">Manage waiters, chefs, and restaurant staff accounts</p>
                  <Button variant="outline" disabled>
                    View Demo
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Settings className="h-5 w-5" />
                    QR Code System
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">Generate QR codes for tables and manage digital menus</p>
                  <Button variant="outline" disabled>
                    View Demo
                  </Button>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
            <CardDescription>Get started with GastroHub</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">1. Create Supabase Project</h3>
                <p className="text-sm text-gray-600">
                  Visit{" "}
                  <a
                    href="https://supabase.com"
                    className="text-blue-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    supabase.com
                  </a>{" "}
                  and create a new project
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">2. Configure Environment Variables</h3>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono">
                  <div>NEXT_PUBLIC_SUPABASE_URL=your_project_url</div>
                  <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">3. Run Database Scripts</h3>
                <p className="text-sm text-gray-600">
                  Execute the SQL scripts in your Supabase SQL editor to create the database schema
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
