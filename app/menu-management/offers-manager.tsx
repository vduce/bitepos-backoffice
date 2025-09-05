"use client"

import React, { useState, useEffect, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, Trash2, GripVertical } from "lucide-react"
import { supabase } from "@/lib/supabase-client"

interface Offer {
  id: string
  restaurant_id: string
  title?: string
  title_de?: string
  description?: string
  description_de?: string
  image_url: string
  display_order: number
  is_active: boolean
  created_at: string
}

interface OffersManagerProps {
  restaurantId: string
  onClose: () => void
}

export const OffersManager: React.FC<OffersManagerProps> = ({ restaurantId, onClose }) => {
  const [offers, setOffers] = useState<Offer[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [newOfferData, setNewOfferData] = useState({
    title: '',
    title_de: '',
    description: '',
    description_de: ''
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchOffers()
  }, [restaurantId])

  const fetchOffers = async () => {
    if (!restaurantId || !supabase) return

    try {
      const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (error) throw error
      setOffers(data || [])
    } catch (error) {
      console.error('Error fetching offers:', error)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length > 0) {
      setSelectedFiles(files.slice(0, 3)) // Limit to 3 files
    }
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0 || !restaurantId || !supabase) return

    setIsUploading(true)
    try {
      const uploadPromises = selectedFiles.map(async (file, index) => {
        // Upload image to storage
        const fileName = `offer-${Date.now()}-${index}-${file.name}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('menu-images')
          .upload(fileName, file)

        if (uploadError) throw uploadError

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('menu-images')
          .getPublicUrl(fileName)

        // Insert new offer
        const { data, error } = await supabase
          .from('offers')
          .insert([{
            restaurant_id: restaurantId,
            title: newOfferData.title || null,
            title_de: newOfferData.title_de || null,
            description: newOfferData.description || null,
            description_de: newOfferData.description_de || null,
            image_url: publicUrl,
            display_order: offers.length + index,
            is_active: true
          }])
          .select()

        if (error) throw error
        return data[0]
      })

      await Promise.all(uploadPromises)

      // Reset form
      setSelectedFiles([])
      setNewOfferData({
        title: '',
        title_de: '',
        description: '',
        description_de: ''
      })
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      
      await fetchOffers()
      alert(`${selectedFiles.length} offer(s) uploaded successfully!`)
    } catch (error) {
      console.error('Error uploading offers:', error)
      alert('Error uploading offers. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const deleteOffer = async (offerId: string) => {
    if (!supabase) return

    try {
      const { error } = await supabase
        .from('offers')
        .update({ is_active: false })
        .eq('id', offerId)

      if (error) throw error
      await fetchOffers()
      alert('Offer deleted successfully!')
    } catch (error) {
      console.error('Error deleting offer:', error)
      alert('Error deleting offer. Please try again.')
    }
  }

  return (
    <div className="space-y-6 max-h-[80vh] overflow-y-auto">
      {/* Upload Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Upload New Offers (Max 3 images)</h3>
        
        {/* Offer Info Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="title">Title (English)</Label>
            <Input
              id="title"
              value={newOfferData.title}
              onChange={(e) => setNewOfferData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Special Offer Title"
            />
          </div>
          <div>
            <Label htmlFor="title_de">Title (German)</Label>
            <Input
              id="title_de"
              value={newOfferData.title_de}
              onChange={(e) => setNewOfferData(prev => ({ ...prev, title_de: e.target.value }))}
              placeholder="Spezielles Angebot Titel"
            />
          </div>
          <div>
            <Label htmlFor="description">Description (English)</Label>
            <Textarea
              id="description"
              value={newOfferData.description}
              onChange={(e) => setNewOfferData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe your special offer..."
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="description_de">Description (German)</Label>
            <Textarea
              id="description_de"
              value={newOfferData.description_de}
              onChange={(e) => setNewOfferData(prev => ({ ...prev, description_de: e.target.value }))}
              placeholder="Beschreiben Sie Ihr spezielles Angebot..."
              rows={3}
            />
          </div>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            id="offers-upload"
          />
          
          {selectedFiles.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="space-y-2">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <p className="text-xs text-gray-600 truncate">{file.name}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={handleUpload} disabled={isUploading}>
                  {isUploading ? 'Uploading...' : `Upload ${selectedFiles.length} Offer(s)`}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedFiles([])
                    if (fileInputRef.current) {
                      fileInputRef.current.value = ''
                    }
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <label htmlFor="offers-upload" className="cursor-pointer">
              <div className="flex flex-col items-center space-y-2">
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload images (Max 3)</span>
                <span className="text-xs text-gray-400">PNG, JPG up to 10MB each</span>
              </div>
            </label>
          )}
        </div>
      </div>

      {/* Current Offers Section */}
      {offers.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Current Offers ({offers.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.map((offer, index) => (
              <div key={offer.id} className="border rounded-lg p-3 relative group">
                <img
                  src={offer.image_url}
                  alt={offer.title || `Offer ${index + 1}`}
                  className="w-full h-32 object-cover rounded mb-2"
                />
                <div className="space-y-1">
                  {offer.title && (
                    <h4 className="font-medium text-sm truncate">{offer.title}</h4>
                  )}
                  {offer.description && (
                    <p className="text-xs text-gray-600 line-clamp-2">{offer.description}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Created: {new Date(offer.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteOffer(offer.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 p-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  )
}
