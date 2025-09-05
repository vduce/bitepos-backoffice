"use client"

import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useTheme } from "@/contexts/theme-context"
import { useLanguage } from "@/contexts/language-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Palette, Type, Layout, Zap, Download, RotateCcw, Eye, Code, Smartphone, Monitor, Tablet } from "lucide-react"

export default function DesignSystemPage() {
  const { theme, updateTheme, resetTheme } = useTheme()
  const { t } = useLanguage()
  const [selectedColor, setSelectedColor] = useState("#FF5722")

  const ColorPalette = ({ colors, title }: { colors: any; title: string }) => (
    <div className="space-y-3">
      <h4 className="font-medium text-sm text-neutral-700">{title}</h4>
      <div className="grid grid-cols-5 gap-2">
        {Object.entries(colors).map(([shade, color]) => (
          <div key={shade} className="text-center">
            <div
              className="w-full h-12 rounded-md border border-neutral-200 cursor-pointer hover:scale-105 transition-transform"
              style={{ backgroundColor: color as string }}
              onClick={() => setSelectedColor(color as string)}
            />
            <div className="mt-1 text-xs text-neutral-600">{shade}</div>
            <div className="text-xs font-mono text-neutral-500">{color}</div>
          </div>
        ))}
      </div>
    </div>
  )

  const TypographyPreview = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-4xl font-bold text-neutral-900 mb-2">GastroHub</h3>
        <p className="text-lg text-neutral-600">Modern Restaurant Management System</p>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-2xl font-semibold text-neutral-900">Heading 1</h4>
          <p className="text-sm text-neutral-500 font-mono">text-2xl font-semibold</p>
        </div>
        <div>
          <h5 className="text-xl font-medium text-neutral-900">Heading 2</h5>
          <p className="text-sm text-neutral-500 font-mono">text-xl font-medium</p>
        </div>
        <div>
          <h6 className="text-lg font-medium text-neutral-900">Heading 3</h6>
          <p className="text-sm text-neutral-500 font-mono">text-lg font-medium</p>
        </div>
        <div>
          <p className="text-base text-neutral-900">Body text - Regular</p>
          <p className="text-sm text-neutral-500 font-mono">text-base</p>
        </div>
        <div>
          <p className="text-sm text-neutral-600">Small text</p>
          <p className="text-sm text-neutral-500 font-mono">text-sm</p>
        </div>
      </div>
    </div>
  )

  const ComponentPreview = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h4 className="font-medium">Buttons</h4>
        <div className="flex flex-wrap gap-3">
          <Button className="bg-gradient-to-r from-primary-500 to-primary-600">Primary</Button>
          <Button variant="outline">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium">Status Badges</h4>
        <div className="flex flex-wrap gap-3">
          <Badge className="bg-success-100 text-success-800 border border-success-200">Completed</Badge>
          <Badge className="bg-warning-100 text-warning-800 border border-warning-200">Preparing</Badge>
          <Badge className="bg-error-100 text-error-800 border border-error-200">Cancelled</Badge>
          <Badge className="bg-info-100 text-info-800 border border-info-200">Pending</Badge>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium">Cards</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Sample Card</CardTitle>
              <CardDescription>This is a sample card description</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-neutral-600">Card content goes here with proper spacing and typography.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary-500 to-primary-600 text-white border-0">
            <CardHeader>
              <CardTitle>Gradient Card</CardTitle>
              <CardDescription className="text-primary-100">Featured card with gradient background</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-primary-100">This card uses the primary gradient styling.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  return (
    <ProtectedRoute allowedRoles={["restaurant_owner", "super_admin"]}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Design System</h1>
              <p className="text-neutral-600 mt-2">Manage GastroHub's visual identity and component library</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" onClick={resetTheme}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset to Default
              </Button>
              <Button className="bg-gradient-to-r from-primary-500 to-primary-600">
                <Download className="w-4 h-4 mr-2" />
                Export Theme
              </Button>
            </div>
          </div>

          <Tabs defaultValue="colors" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="colors" className="flex items-center space-x-2">
                <Palette className="w-4 h-4" />
                <span>Colors</span>
              </TabsTrigger>
              <TabsTrigger value="typography" className="flex items-center space-x-2">
                <Type className="w-4 h-4" />
                <span>Typography</span>
              </TabsTrigger>
              <TabsTrigger value="components" className="flex items-center space-x-2">
                <Layout className="w-4 h-4" />
                <span>Components</span>
              </TabsTrigger>
              <TabsTrigger value="spacing" className="flex items-center space-x-2">
                <Zap className="w-4 h-4" />
                <span>Spacing</span>
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex items-center space-x-2">
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="colors" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Brand Colors</CardTitle>
                    <CardDescription>Primary brand colors used throughout GastroHub</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ColorPalette colors={theme.colors.primary} title="Primary Colors" />
                    <ColorPalette colors={theme.colors.secondary} title="Secondary Colors" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Colors</CardTitle>
                    <CardDescription>Semantic colors for different states and feedback</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ColorPalette colors={theme.colors.success} title="Success" />
                    <ColorPalette colors={theme.colors.warning} title="Warning" />
                    <ColorPalette colors={theme.colors.error} title="Error" />
                    <ColorPalette colors={theme.colors.info} title="Info" />
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Neutral Colors</CardTitle>
                  <CardDescription>Grayscale colors for text, borders, and backgrounds</CardDescription>
                </CardHeader>
                <CardContent>
                  <ColorPalette colors={theme.colors.neutral} title="Neutral Palette" />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="typography" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Typography Scale</CardTitle>
                    <CardDescription>Font sizes and hierarchy used in GastroHub</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <TypographyPreview />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Font Settings</CardTitle>
                    <CardDescription>Configure font families and weights</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Primary Font Family</Label>
                      <Input
                        value={theme.typography.fontFamily.primary}
                        onChange={(e) =>
                          updateTheme({
                            typography: {
                              ...theme.typography,
                              fontFamily: {
                                ...theme.typography.fontFamily,
                                primary: e.target.value,
                              },
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Monospace Font Family</Label>
                      <Input
                        value={theme.typography.fontFamily.mono}
                        onChange={(e) =>
                          updateTheme({
                            typography: {
                              ...theme.typography,
                              fontFamily: {
                                ...theme.typography.fontFamily,
                                mono: e.target.value,
                              },
                            },
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <h4 className="font-medium">Font Weights</h4>
                      {Object.entries(theme.typography.fontWeight).map(([weight, value]) => (
                        <div key={weight} className="flex items-center justify-between">
                          <span className="text-sm capitalize">{weight}</span>
                          <span className="font-mono text-sm text-neutral-500">{value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="components" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Component Library</CardTitle>
                  <CardDescription>Preview of GastroHub's UI components with current theme</CardDescription>
                </CardHeader>
                <CardContent>
                  <ComponentPreview />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="spacing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Spacing System</CardTitle>
                  <CardDescription>Consistent spacing scale based on 8px grid system</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(theme.spacing).map(([size, value]) => (
                      <div key={size} className="flex items-center space-x-4">
                        <div className="w-16 text-sm font-mono">{size}</div>
                        <div className="w-20 text-sm font-mono text-neutral-500">{value}</div>
                        <div className="bg-primary-500 h-4" style={{ width: value }} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Responsive Preview</CardTitle>
                  <CardDescription>See how your design system looks across different devices</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4 mb-6">
                    <Button variant="outline" size="sm">
                      <Monitor className="w-4 h-4 mr-2" />
                      Desktop
                    </Button>
                    <Button variant="outline" size="sm">
                      <Tablet className="w-4 h-4 mr-2" />
                      Tablet
                    </Button>
                    <Button variant="outline" size="sm">
                      <Smartphone className="w-4 h-4 mr-2" />
                      Mobile
                    </Button>
                  </div>

                  <div className="border border-neutral-200 rounded-lg p-6 bg-neutral-50">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                      <h3 className="text-xl font-semibold text-neutral-900 mb-4">GastroHub Dashboard Preview</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-gradient-to-br from-primary-500 to-primary-600 text-white">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-primary-100 text-sm">Today's Orders</p>
                                <p className="text-2xl font-bold">127</p>
                              </div>
                              <div className="bg-white bg-opacity-20 p-2 rounded">
                                <Code className="w-5 h-5" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardContent className="p-4">
                            <h4 className="font-medium mb-2">Recent Activity</h4>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span>New order #1234</span>
                                <Badge className="bg-success-100 text-success-800">Completed</Badge>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span>Table 5 ready</span>
                                <Badge className="bg-warning-100 text-warning-800">Preparing</Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardContent className="p-4">
                            <h4 className="font-medium mb-2">Quick Actions</h4>
                            <div className="space-y-2">
                              <Button size="sm" className="w-full bg-gradient-to-r from-primary-500 to-primary-600">
                                Add Menu Item
                              </Button>
                              <Button size="sm" variant="outline" className="w-full bg-transparent">
                                Generate QR Code
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
