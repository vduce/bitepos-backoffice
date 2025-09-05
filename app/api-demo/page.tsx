'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { Code, Play, ExternalLink, Globe, Smartphone, Database, Key } from 'lucide-react';

// Mock API Client for demonstration
class DemoApiClient {
  constructor(private apiKey: string, private baseUrl: string = '/api/v1') {}

  async request(endpoint: string) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      // For demo purposes, return mock data
      return this.getMockData(endpoint);
    }
  }

  private getMockData(endpoint: string) {
    const mockResponses: Record<string, any> = {
      '/restaurants': {
        success: true,
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614174000',
            name: 'Demo Italian Bistro',
            subdomain: 'demo-bistro',
            cuisine_type: 'Italian',
            phone: '+1 (555) 123-4567',
            email: 'info@demobistro.com',
            address: '123 Main St, Demo City, DC 12345',
            logo_url: '/placeholder-logo.png',
            is_active: true,
          },
          {
            id: '987fcdeb-51a2-43d7-8f9e-123456789abc',
            name: 'Demo Sushi House',
            subdomain: 'demo-sushi',
            cuisine_type: 'Japanese',
            phone: '+1 (555) 987-6543',
            email: 'hello@demosushi.com',
            address: '456 Oak Ave, Demo City, DC 12345',
            logo_url: '/placeholder-logo.png',
            is_active: true,
          },
        ],
        meta: {
          timestamp: new Date().toISOString(),
          version: 'v1',
          request_id: 'req_demo_123',
          pagination: {
            page: 1,
            limit: 20,
            total: 2,
            total_pages: 1,
          },
        },
      },
      '/restaurants/123e4567-e89b-12d3-a456-426614174000/menu': {
        success: true,
        data: [
          {
            id: 'menu_1',
            name: 'Margherita Pizza',
            description: 'Classic pizza with fresh mozzarella, tomato sauce, and basil',
            price: 18.99,
            category: 'Pizza',
            is_available: true,
            dietary_info: ['vegetarian'],
            spice_level: 0,
          },
          {
            id: 'menu_2',
            name: 'Spaghetti Carbonara',
            description: 'Traditional Roman pasta with eggs, cheese, and pancetta',
            price: 22.50,
            category: 'Pasta',
            is_available: true,
            dietary_info: [],
            spice_level: 0,
          },
          {
            id: 'menu_3',
            name: 'Caesar Salad',
            description: 'Crisp romaine lettuce with Caesar dressing and croutons',
            price: 14.99,
            category: 'Salads',
            is_available: true,
            dietary_info: ['vegetarian'],
            spice_level: 0,
          },
        ],
        meta: {
          timestamp: new Date().toISOString(),
          version: 'v1',
          request_id: 'req_demo_456',
        },
      },
    };

    return mockResponses[endpoint] || {
      success: false,
      error: { code: 'NOT_FOUND', message: 'Endpoint not found in demo' },
    };
  }
}

export default function ApiIntegrationDemo() {
  const [apiKey, setApiKey] = useState('vd_demo_key_for_testing_purposes_only');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState('/restaurants');

  const apiClient = new DemoApiClient(apiKey);

  const endpoints = [
    {
      path: '/restaurants',
      method: 'GET',
      description: 'Get list of restaurants',
      example: 'Get all active restaurants with pagination',
    },
    {
      path: '/restaurants/{id}',
      method: 'GET',
      description: 'Get specific restaurant details',
      example: 'Get detailed information for a restaurant',
    },
    {
      path: '/restaurants/{id}/menu',
      method: 'GET',
      description: 'Get restaurant menu items',
      example: 'Get menu items with optional filters',
    },
    {
      path: '/restaurants/{id}/blogs',
      method: 'GET',
      description: 'Get restaurant blog posts',
      example: 'Get published blog posts',
    },
    {
      path: '/restaurants/{id}/gallery',
      method: 'GET',
      description: 'Get restaurant gallery images',
      example: 'Get gallery with optional category filter',
    },
  ];

  const testEndpoint = async (endpoint: string) => {
    setLoading(true);
    setSelectedEndpoint(endpoint);

    try {
      // Replace {id} with demo restaurant ID for testing
      const testEndpoint = endpoint.replace('{id}', '123e4567-e89b-12d3-a456-426614174000');
      const response = await apiClient.request(testEndpoint);
      setResults(response);

      toast({
        title: 'Success',
        description: `Successfully fetched data from ${endpoint}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to fetch data',
        variant: 'destructive',
      });
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const codeExamples = {
    javascript: `// JavaScript/React Example
import { useState, useEffect } from 'react';

const RestaurantData = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await fetch('/api/v1/restaurants', {
          headers: {
            'X-API-Key': '${apiKey}',
            'Content-Type': 'application/json',
          },
        });
        
        const data = await response.json();
        setRestaurants(data.data);
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div>
          {restaurants.map(restaurant => (
            <div key={restaurant.id}>
              <h3>{restaurant.name}</h3>
              <p>{restaurant.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};`,
    python: `# Python Example
import requests

class RestaurantAPI:
    def __init__(self, api_key, base_url="https://your-domain.com/api/v1"):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            'X-API-Key': api_key,
            'Content-Type': 'application/json'
        }
    
    def get_restaurants(self, **params):
        response = requests.get(
            f"{self.base_url}/restaurants",
            headers=self.headers,
            params=params
        )
        return response.json()
    
    def get_menu(self, restaurant_id, **filters):
        response = requests.get(
            f"{self.base_url}/restaurants/{restaurant_id}/menu",
            headers=self.headers,
            params=filters
        )
        return response.json()

# Usage
api = RestaurantAPI("${apiKey}")
restaurants = api.get_restaurants(limit=10)
print(f"Found {len(restaurants['data'])} restaurants")`,
    php: `<?php
// PHP Example
class RestaurantAPI {
    private $apiKey;
    private $baseUrl;
    
    public function __construct($apiKey, $baseUrl = 'https://your-domain.com/api/v1') {
        $this->apiKey = $apiKey;
        $this->baseUrl = $baseUrl;
    }
    
    private function request($endpoint, $params = []) {
        $url = $this->baseUrl . $endpoint;
        
        if (!empty($params)) {
            $url .= '?' . http_build_query($params);
        }
        
        $context = stream_context_create([
            'http' => [
                'method' => 'GET',
                'header' => [
                    'Content-Type: application/json',
                    'X-API-Key: ' . $this->apiKey
                ]
            ]
        ]);
        
        return json_decode(file_get_contents($url, false, $context), true);
    }
    
    public function getRestaurants($params = []) {
        return $this->request('/restaurants', $params);
    }
    
    public function getMenu($restaurantId, $filters = []) {
        return $this->request("/restaurants/$restaurantId/menu", $filters);
    }
}

// Usage
$api = new RestaurantAPI('${apiKey}');
$restaurants = $api->getRestaurants(['limit' => 10]);
echo "Found " . count($restaurants['data']) . " restaurants\\n";
?>`,
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Restaurant API Integration Demo</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Explore how to integrate with our Restaurant Platform API to build custom frontends and applications.
          Try the live endpoints and see code examples in multiple languages.
        </p>
        <div className="flex justify-center space-x-4">
          <Badge variant="outline" className="px-3 py-1">
            <Globe className="h-4 w-4 mr-1" />
            REST API
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Database className="h-4 w-4 mr-1" />
            JSON Response
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Key className="h-4 w-4 mr-1" />
            API Key Auth
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="demo" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="demo">Live Demo</TabsTrigger>
          <TabsTrigger value="code">Code Examples</TabsTrigger>
          <TabsTrigger value="docs">Documentation</TabsTrigger>
        </TabsList>

        <TabsContent value="demo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                API Testing Playground
              </CardTitle>
              <CardDescription>
                Test our API endpoints with your API key. Try different endpoints to see live responses.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key"
                  className="font-mono"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Using demo key for testing. Get your real API key from the admin panel.
                </p>
              </div>

              <div className="grid gap-4">
                <h3 className="font-semibold">Available Endpoints</h3>
                <div className="grid gap-2">
                  {endpoints.map((endpoint) => (
                    <div
                      key={endpoint.path}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {endpoint.method}
                          </Badge>
                          <code className="text-sm font-mono">{endpoint.path}</code>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{endpoint.description}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => testEndpoint(endpoint.path)}
                        disabled={loading}
                      >
                        {loading && selectedEndpoint === endpoint.path ? 'Testing...' : 'Test'}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {results && (
            <Card>
              <CardHeader>
                <CardTitle>API Response</CardTitle>
                <CardDescription>
                  Response from <code className="font-mono">{selectedEndpoint}</code>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="code" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Integration Examples
                </CardTitle>
                <CardDescription>
                  Copy and paste these examples to get started with your favorite language or framework.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="javascript">
                  <TabsList>
                    <TabsTrigger value="javascript">JavaScript/React</TabsTrigger>
                    <TabsTrigger value="python">Python</TabsTrigger>
                    <TabsTrigger value="php">PHP</TabsTrigger>
                  </TabsList>
                  {Object.entries(codeExamples).map(([lang, code]) => (
                    <TabsContent key={lang} value={lang}>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                        {code}
                      </pre>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Web Applications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <strong>Perfect for:</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                      <li>Custom restaurant websites</li>
                      <li>Multi-restaurant marketplaces</li>
                      <li>Menu management dashboards</li>
                      <li>Blog content integration</li>
                    </ul>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Web Examples
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Mobile Apps
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <strong>Perfect for:</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                      <li>Restaurant mobile apps</li>
                      <li>Food delivery platforms</li>
                      <li>Menu browsing apps</li>
                      <li>Gallery showcases</li>
                    </ul>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Mobile Examples
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="docs" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>API Documentation</CardTitle>
                <CardDescription>
                  Complete API reference with all endpoints, parameters, and response formats.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" size="lg">
                  <ExternalLink className="h-5 w-5 mr-2" />
                  View Full API Documentation
                </Button>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Quick Links</h4>
                    <ul className="space-y-1 text-sm">
                      <li><a href="#" className="text-blue-600 hover:underline">Authentication Guide</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">Rate Limiting</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">Error Handling</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">Pagination</a></li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Resources</h4>
                    <ul className="space-y-1 text-sm">
                      <li><a href="#" className="text-blue-600 hover:underline">SDKs & Libraries</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">Postman Collection</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">OpenAPI Spec</a></li>
                      <li><a href="#" className="text-blue-600 hover:underline">Changelog</a></li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Getting Started</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">1</div>
                    <div>
                      <h4 className="font-semibold">Get an API Key</h4>
                      <p className="text-sm text-gray-600">Generate an API key from your admin dashboard with the required permissions.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">2</div>
                    <div>
                      <h4 className="font-semibold">Make Your First Request</h4>
                      <p className="text-sm text-gray-600">Use the X-API-Key header to authenticate and start fetching restaurant data.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">3</div>
                    <div>
                      <h4 className="font-semibold">Build Your Application</h4>
                      <p className="text-sm text-gray-600">Integrate the API into your frontend application using our comprehensive documentation.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
