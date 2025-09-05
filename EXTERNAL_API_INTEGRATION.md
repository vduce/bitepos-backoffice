# External API Integration Examples

This document provides comprehensive examples for integrating with the Restaurant Platform API from external frontends and applications.

## Table of Contents

1. [Authentication Setup](#authentication-setup)
2. [JavaScript/React Examples](#javascriptreact-examples)
3. [Python Examples](#python-examples)
4. [PHP Examples](#php-examples)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [Best Practices](#best-practices)

## Authentication Setup

All API requests require an API key in the `X-API-Key` header:

```bash
curl -X GET "https://your-domain.com/api/v1/restaurants" \
  -H "X-API-Key: vd_your_api_key_here" \
  -H "Content-Type: application/json"
```

## JavaScript/React Examples

### 1. Restaurant Data Fetcher

```javascript
// api-client.js
class RestaurantApiClient {
  constructor(apiKey, baseUrl = 'https://your-domain.com/api/v1') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Get all restaurants
  async getRestaurants(params = {}) {
    const queryParams = new URLSearchParams(params);
    return this.request(`/restaurants?${queryParams}`);
  }

  // Get specific restaurant
  async getRestaurant(restaurantId) {
    return this.request(`/restaurants/${restaurantId}`);
  }

  // Get restaurant menu
  async getMenu(restaurantId, filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/restaurants/${restaurantId}/menu?${queryParams}`);
  }

  // Get restaurant blog posts
  async getBlogs(restaurantId, filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/restaurants/${restaurantId}/blogs?${queryParams}`);
  }

  // Get restaurant gallery
  async getGallery(restaurantId, filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/restaurants/${restaurantId}/gallery?${queryParams}`);
  }
}

export default RestaurantApiClient;
```

### 2. React Hook for Restaurant Data

```jsx
// hooks/useRestaurantApi.js
import { useState, useEffect } from 'react';
import RestaurantApiClient from '../api-client';

const apiClient = new RestaurantApiClient(process.env.REACT_APP_API_KEY);

export function useRestaurant(restaurantId) {
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchRestaurant() {
      try {
        setLoading(true);
        const response = await apiClient.getRestaurant(restaurantId);
        setRestaurant(response.data);
        setError(null);
      } catch (err) {
        setError(err.message);
        setRestaurant(null);
      } finally {
        setLoading(false);
      }
    }

    if (restaurantId) {
      fetchRestaurant();
    }
  }, [restaurantId]);

  return { restaurant, loading, error };
}

export function useMenu(restaurantId, filters = {}) {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    async function fetchMenu() {
      try {
        setLoading(true);
        const response = await apiClient.getMenu(restaurantId, filters);
        setMenu(response.data);
        setPagination(response.meta.pagination);
        setError(null);
      } catch (err) {
        setError(err.message);
        setMenu([]);
      } finally {
        setLoading(false);
      }
    }

    if (restaurantId) {
      fetchMenu();
    }
  }, [restaurantId, JSON.stringify(filters)]);

  return { menu, loading, error, pagination };
}
```

### 3. React Component Example

```jsx
// components/RestaurantMenu.jsx
import React from 'react';
import { useMenu } from '../hooks/useRestaurantApi';

function RestaurantMenu({ restaurantId, category }) {
  const { menu, loading, error, pagination } = useMenu(restaurantId, {
    category,
    available_only: true,
    limit: 10
  });

  if (loading) return <div className="loading">Loading menu...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="restaurant-menu">
      <h2>Menu</h2>
      <div className="menu-grid">
        {menu.map((item) => (
          <div key={item.id} className="menu-item">
            {item.image_url && (
              <img src={item.image_url} alt={item.name} />
            )}
            <h3>{item.name}</h3>
            <p className="description">{item.description}</p>
            <p className="price">${item.price}</p>
            <div className="dietary-info">
              {item.dietary_info?.map((info) => (
                <span key={info} className="dietary-badge">{info}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {pagination && (
        <div className="pagination">
          <p>
            Showing {menu.length} of {pagination.total} items
            (Page {pagination.page} of {pagination.total_pages})
          </p>
        </div>
      )}
    </div>
  );
}

export default RestaurantMenu;
```

## Python Examples

### 1. Python API Client

```python
# restaurant_api.py
import requests
from typing import Dict, List, Optional
import json

class RestaurantApiClient:
    def __init__(self, api_key: str, base_url: str = "https://your-domain.com/api/v1"):
        self.api_key = api_key
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'X-API-Key': api_key
        })

    def _request(self, endpoint: str, method: str = 'GET', params: Optional[Dict] = None) -> Dict:
        """Make API request with error handling."""
        url = f"{self.base_url}{endpoint}"
        
        try:
            response = self.session.request(method, url, params=params)
            data = response.json()
            
            if not response.ok:
                raise Exception(f"API Error: {data.get('error', {}).get('message', 'Unknown error')}")
            
            return data
        except requests.exceptions.RequestException as e:
            raise Exception(f"Request failed: {str(e)}")

    def get_restaurants(self, **params) -> Dict:
        """Get list of restaurants."""
        return self._request('/restaurants', params=params)

    def get_restaurant(self, restaurant_id: str) -> Dict:
        """Get specific restaurant."""
        return self._request(f'/restaurants/{restaurant_id}')

    def get_menu(self, restaurant_id: str, **filters) -> Dict:
        """Get restaurant menu with optional filters."""
        return self._request(f'/restaurants/{restaurant_id}/menu', params=filters)

    def get_blogs(self, restaurant_id: str, **filters) -> Dict:
        """Get restaurant blog posts."""
        return self._request(f'/restaurants/{restaurant_id}/blogs', params=filters)

    def get_gallery(self, restaurant_id: str, **filters) -> Dict:
        """Get restaurant gallery."""
        return self._request(f'/restaurants/{restaurant_id}/gallery', params=filters)

# Usage example
if __name__ == "__main__":
    client = RestaurantApiClient("vd_your_api_key_here")
    
    # Get all restaurants
    restaurants = client.get_restaurants(limit=5)
    print(f"Found {restaurants['meta']['pagination']['total']} restaurants")
    
    # Get menu for first restaurant
    if restaurants['data']:
        restaurant_id = restaurants['data'][0]['id']
        menu = client.get_menu(restaurant_id, category='appetizers')
        print(f"Found {len(menu['data'])} appetizers")
```

### 2. Django Integration Example

```python
# django_example/views.py
from django.shortcuts import render
from django.conf import settings
from .restaurant_api import RestaurantApiClient

def restaurant_detail(request, restaurant_id):
    client = RestaurantApiClient(settings.RESTAURANT_API_KEY)
    
    try:
        # Get restaurant details
        restaurant_response = client.get_restaurant(restaurant_id)
        restaurant = restaurant_response['data']
        
        # Get menu
        menu_response = client.get_menu(restaurant_id, available_only=True)
        menu_items = menu_response['data']
        
        # Group menu items by category
        menu_by_category = {}
        for item in menu_items:
            category = item['category']
            if category not in menu_by_category:
                menu_by_category[category] = []
            menu_by_category[category].append(item)
        
        context = {
            'restaurant': restaurant,
            'menu_by_category': menu_by_category,
        }
        
        return render(request, 'restaurant_detail.html', context)
        
    except Exception as e:
        context = {'error': str(e)}
        return render(request, 'error.html', context)
```

## PHP Examples

### 1. PHP API Client

```php
<?php
// RestaurantApiClient.php

class RestaurantApiClient {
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
        
        $response = file_get_contents($url, false, $context);
        
        if ($response === false) {
            throw new Exception('API request failed');
        }
        
        $data = json_decode($response, true);
        
        if (!$data['success']) {
            throw new Exception($data['error']['message'] ?? 'API error');
        }
        
        return $data;
    }
    
    public function getRestaurants($params = []) {
        return $this->request('/restaurants', $params);
    }
    
    public function getRestaurant($restaurantId) {
        return $this->request("/restaurants/$restaurantId");
    }
    
    public function getMenu($restaurantId, $filters = []) {
        return $this->request("/restaurants/$restaurantId/menu", $filters);
    }
    
    public function getBlogs($restaurantId, $filters = []) {
        return $this->request("/restaurants/$restaurantId/blogs", $filters);
    }
    
    public function getGallery($restaurantId, $filters = []) {
        return $this->request("/restaurants/$restaurantId/gallery", $filters);
    }
}

// Usage example
try {
    $client = new RestaurantApiClient('vd_your_api_key_here');
    
    $restaurants = $client->getRestaurants(['limit' => 10]);
    echo "Found " . $restaurants['meta']['pagination']['total'] . " restaurants\n";
    
    if (!empty($restaurants['data'])) {
        $restaurantId = $restaurants['data'][0]['id'];
        $menu = $client->getMenu($restaurantId, ['category' => 'mains']);
        echo "Found " . count($menu['data']) . " main courses\n";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
```

## Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "code": "UNAUTHORIZED",
      "message": "Valid API key required"
    }
  ],
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "version": "v1",
    "request_id": "req_123456789"
  }
}
```

### Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `UNAUTHORIZED` | Missing or invalid API key | 401 |
| `FORBIDDEN` | Insufficient permissions | 403 |
| `VALIDATION_ERROR` | Invalid request parameters | 400 |
| `RESOURCE_NOT_FOUND` | Restaurant/resource not found | 404 |
| `RATE_LIMIT_EXCEEDED` | Too many requests | 429 |
| `INTERNAL_ERROR` | Server error | 500 |

## Rate Limiting

### Rate Limit Headers

Every API response includes rate limiting information:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 995
X-RateLimit-Reset: 1705320600
```

### Handling Rate Limits

```javascript
// JavaScript example
async function handleRateLimit(apiCall) {
  try {
    const response = await apiCall();
    return response;
  } catch (error) {
    if (error.status === 429) {
      const resetTime = parseInt(error.headers['X-RateLimit-Reset']);
      const waitTime = resetTime - Math.floor(Date.now() / 1000);
      
      console.log(`Rate limited. Waiting ${waitTime} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
      
      // Retry the request
      return apiCall();
    }
    throw error;
  }
}
```

## Best Practices

### 1. Caching

```javascript
// Implement client-side caching to reduce API calls
const cache = new Map();

async function getCachedData(key, apiCall, ttl = 300000) { // 5 minutes TTL
  const cached = cache.get(key);
  
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }
  
  const data = await apiCall();
  cache.set(key, { data, timestamp: Date.now() });
  
  return data;
}
```

### 2. Pagination Handling

```javascript
// Load all pages automatically
async function getAllMenuItems(restaurantId) {
  const allItems = [];
  let page = 1;
  let hasMore = true;
  
  while (hasMore) {
    const response = await apiClient.getMenu(restaurantId, { page, limit: 50 });
    allItems.push(...response.data);
    
    hasMore = response.meta.pagination.page < response.meta.pagination.total_pages;
    page++;
  }
  
  return allItems;
}
```

### 3. Error Recovery

```javascript
// Implement retry logic with exponential backoff
async function apiCallWithRetry(apiCall, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiCall();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      const waitTime = Math.pow(2, i) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}
```

### 4. Performance Optimization

- Use appropriate page sizes (10-50 items per page)
- Cache frequently accessed data
- Implement lazy loading for images
- Use filters to reduce data transfer
- Monitor rate limits and implement queuing

### 5. Security

- Store API keys securely (environment variables)
- Use HTTPS for all requests
- Validate data on both client and server
- Implement proper error handling
- Log API usage for monitoring

This completes the external API integration guide with comprehensive examples for popular languages and frameworks!
