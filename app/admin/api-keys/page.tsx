'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Eye, EyeOff, Copy, Trash2, Plus, Key, BarChart3, Shield } from 'lucide-react';

interface ApiKey {
  id: string;
  name: string;
  key_hash: string;
  permissions: string[];
  rate_limit: number;
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
  expires_at?: string;
  usage_stats?: {
    total_requests: number;
    requests_today: number;
    requests_this_month: number;
  };
}

const AVAILABLE_PERMISSIONS = [
  { id: 'restaurant:read', label: 'Read Restaurant Data', description: 'Access restaurant information' },
  { id: 'menu:read', label: 'Read Menu Items', description: 'Access menu and item data' },
  { id: 'blogs:read', label: 'Read Blog Posts', description: 'Access blog content' },
  { id: 'gallery:read', label: 'Read Gallery', description: 'Access gallery images' },
  { id: 'menu:write', label: 'Write Menu Items', description: 'Create and update menu items' },
  { id: 'blogs:write', label: 'Write Blog Posts', description: 'Create and update blog posts' },
  { id: 'gallery:write', label: 'Write Gallery', description: 'Upload and manage gallery images' },
  { id: '*', label: 'All Permissions', description: 'Full access to all resources' },
];

export default function ApiKeyManagement() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newKeyData, setNewKeyData] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

  const [createForm, setCreateForm] = useState({
    name: '',
    permissions: [] as string[],
    rate_limit: 1000,
    expires_at: '',
  });

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      setLoading(true);
      // This would be your actual API call
      // const response = await fetch('/api/admin/api-keys');
      // const data = await response.json();
      // setApiKeys(data.apiKeys);
      
      // Mock data for demonstration
      setApiKeys([
        {
          id: '1',
          name: 'Frontend App',
          key_hash: 'vd_********************************',
          permissions: ['restaurant:read', 'menu:read', 'blogs:read'],
          rate_limit: 1000,
          is_active: true,
          created_at: '2024-01-10T10:00:00Z',
          last_used_at: '2024-01-15T08:30:00Z',
          usage_stats: {
            total_requests: 15420,
            requests_today: 89,
            requests_this_month: 2340,
          },
        },
        {
          id: '2',
          name: 'Mobile App',
          key_hash: 'vd_********************************',
          permissions: ['restaurant:read', 'menu:read'],
          rate_limit: 500,
          is_active: true,
          created_at: '2024-01-05T14:30:00Z',
          usage_stats: {
            total_requests: 8765,
            requests_today: 45,
            requests_this_month: 1234,
          },
        },
      ]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load API keys',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createApiKey = async () => {
    try {
      // Validate form
      if (!createForm.name.trim()) {
        toast({
          title: 'Error',
          description: 'Please enter a name for the API key',
          variant: 'destructive',
        });
        return;
      }

      if (createForm.permissions.length === 0) {
        toast({
          title: 'Error',
          description: 'Please select at least one permission',
          variant: 'destructive',
        });
        return;
      }

      // This would be your actual API call
      // const response = await fetch('/api/admin/api-keys', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(createForm),
      // });
      // const data = await response.json();

      // Mock response for demonstration
      const mockApiKey = 'vd_' + Array(32).fill(0).map(() => Math.random().toString(36)[2]).join('');
      setNewKeyData(mockApiKey);

      toast({
        title: 'Success',
        description: 'API key created successfully',
      });

      // Reset form
      setCreateForm({
        name: '',
        permissions: [],
        rate_limit: 1000,
        expires_at: '',
      });

      // Refresh the list
      fetchApiKeys();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create API key',
        variant: 'destructive',
      });
    }
  };

  const deleteApiKey = async (id: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return;
    }

    try {
      // This would be your actual API call
      // await fetch(`/api/admin/api-keys/${id}`, { method: 'DELETE' });

      toast({
        title: 'Success',
        description: 'API key deleted successfully',
      });

      fetchApiKeys();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete API key',
        variant: 'destructive',
      });
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    const newRevealed = new Set(revealedKeys);
    if (newRevealed.has(keyId)) {
      newRevealed.delete(keyId);
    } else {
      newRevealed.add(keyId);
    }
    setRevealedKeys(newRevealed);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: 'API key copied to clipboard',
    });
  };

  const handlePermissionChange = (permission: string, checked: boolean) => {
    setCreateForm(prev => ({
      ...prev,
      permissions: checked
        ? [...prev.permissions, permission]
        : prev.permissions.filter(p => p !== permission)
    }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">API Key Management</h1>
          <p className="text-gray-600 mt-2">Manage API keys for external access to your restaurant data</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create API Key
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New API Key</DialogTitle>
              <DialogDescription>
                Generate a new API key for external applications to access your restaurant data.
              </DialogDescription>
            </DialogHeader>

            {newKeyData ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center mb-2">
                    <Shield className="h-5 w-5 text-green-600 mr-2" />
                    <span className="font-medium text-green-800">API Key Created</span>
                  </div>
                  <p className="text-sm text-green-700 mb-3">
                    Save this key safely. You won't be able to see it again.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Input value={newKeyData} readOnly className="font-mono text-sm" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(newKeyData)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    setNewKeyData(null);
                    setShowCreateDialog(false);
                  }}
                  className="w-full"
                >
                  Done
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Key Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Frontend App, Mobile App"
                    value={createForm.name}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>Permissions</Label>
                  <div className="mt-2 space-y-3 max-h-48 overflow-y-auto">
                    {AVAILABLE_PERMISSIONS.map((permission) => (
                      <div key={permission.id} className="flex items-start space-x-3">
                        <Checkbox
                          id={permission.id}
                          checked={createForm.permissions.includes(permission.id)}
                          onCheckedChange={(checked: boolean) =>
                            handlePermissionChange(permission.id, checked)
                          }
                        />
                        <div className="flex-1">
                          <Label htmlFor={permission.id} className="text-sm font-medium">
                            {permission.label}
                          </Label>
                          <p className="text-xs text-gray-500">{permission.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="rate_limit">Rate Limit (requests/hour)</Label>
                  <Select
                    value={createForm.rate_limit.toString()}
                    onValueChange={(value) =>
                      setCreateForm(prev => ({ ...prev, rate_limit: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="100">100</SelectItem>
                      <SelectItem value="500">500</SelectItem>
                      <SelectItem value="1000">1,000</SelectItem>
                      <SelectItem value="5000">5,000</SelectItem>
                      <SelectItem value="10000">10,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="expires_at">Expiration Date (Optional)</Label>
                  <Input
                    id="expires_at"
                    type="date"
                    value={createForm.expires_at}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, expires_at: e.target.value }))}
                  />
                </div>

                <Button onClick={createApiKey} className="w-full">
                  Create API Key
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {apiKeys.map((apiKey) => (
          <Card key={apiKey.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    {apiKey.name}
                    <Badge variant={apiKey.is_active ? 'default' : 'secondary'}>
                      {apiKey.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    Created {formatDate(apiKey.created_at)}
                    {apiKey.last_used_at && (
                      <> • Last used {formatDate(apiKey.last_used_at)}</>
                    )}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteApiKey(apiKey.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">API Key</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input
                    value={revealedKeys.has(apiKey.id) ? apiKey.key_hash : apiKey.key_hash}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleKeyVisibility(apiKey.id)}
                  >
                    {revealedKeys.has(apiKey.id) ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(apiKey.key_hash)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Permissions</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {apiKey.permissions.map((permission) => (
                      <Badge key={permission} variant="outline" className="text-xs">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Rate Limit</Label>
                  <p className="text-sm text-gray-600 mt-1">{apiKey.rate_limit.toLocaleString()} requests/hour</p>
                </div>
              </div>

              {apiKey.usage_stats && (
                <div>
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Usage Statistics
                  </Label>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-semibold">{apiKey.usage_stats.requests_today}</div>
                      <div className="text-xs text-gray-500">Today</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-semibold">{apiKey.usage_stats.requests_this_month.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">This Month</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-semibold">{apiKey.usage_stats.total_requests.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {apiKeys.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No API Keys</h3>
              <p className="text-gray-600 mb-4">
                Create your first API key to enable external access to your restaurant data.
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create API Key
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
