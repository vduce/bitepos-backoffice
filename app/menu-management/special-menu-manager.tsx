"use client"

import React, { useState, useEffect, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"
import { supabase } from "@/lib/supabase-client"

interface SpecialImage {
  id: string
  image_url: string
  created_at: string
  is_active: boolean
}

interface SpecialMenuManagerProps {
  restaurantId: string
  onClose: () => void
}

export const SpecialMenuManager: React.FC<SpecialMenuManagerProps> = ({ restaurantId, onClose }) => {
  const [currentSpecial, setCurrentSpecial] = useState<SpecialImage | null>(null)
  const [pastSpecials, setPastSpecials] = useState<SpecialImage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchSpecials()
  }, [restaurantId])

  const fetchSpecials = async () => {
    if (!restaurantId || !supabase) return

    try {
      const { data, error } = await supabase
        .from('daily_specials')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error

      const active = data?.find(special => special.is_active) || null
      const past = data?.filter(special => !special.is_active) || []
      
      setCurrentSpecial(active)
      setPastSpecials(past)
    } catch (error) {
      console.error('Error fetching specials:', error)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !restaurantId || !supabase) return

    setIsUploading(true)
    try {
      // First, deactivate current special if it exists
      if (currentSpecial) {
        await supabase
          .from('daily_specials')
          .update({ is_active: false })
          .eq('id', currentSpecial.id)
      }

      // Upload image to storage
      const fileName = `special-${Date.now()}-${selectedFile.name}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(fileName, selectedFile)

      if (uploadError) throw uploadError

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('menu-images')
        .getPublicUrl(fileName)

      // Insert new special
      const { data, error } = await supabase
        .from('daily_specials')
        .insert([{
          restaurant_id: restaurantId,
          image_url: publicUrl,
          is_active: true
        }])
        .select()

      if (error) throw error

      // Reset form and fetch updated data
      setSelectedFile(null)
      setPreviewUrl(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      
      await fetchSpecials()
      alert('Today\'s special updated successfully!')
    } catch (error) {
      console.error('Error uploading special:', error)
      alert('Error uploading image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const setAsActive = async (specialId: string) => {
    if (!supabase) return

    try {
      // Deactivate current special
      if (currentSpecial) {
        await supabase
          .from('daily_specials')
          .update({ is_active: false })
          .eq('id', currentSpecial.id)
      }

      // Activate selected special
      await supabase
        .from('daily_specials')
        .update({ is_active: true })
        .eq('id', specialId)

      await fetchSpecials()
      alert('Special activated successfully!')
    } catch (error) {
      console.error('Error activating special:', error)
      alert('Error activating special. Please try again.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Upload New Special</h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="special-image-upload"
          />
          
          {previewUrl ? (
            <div className="space-y-4">
              <img
                src={previewUrl}
                alt="Preview"
                className="max-w-full h-48 object-cover rounded-lg mx-auto"
              />
              <div className="flex gap-2 justify-center">
                <Button onClick={handleUpload} disabled={isUploading}>
                  {isUploading ? 'Uploading...' : 'Upload Special'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedFile(null)
                    setPreviewUrl(null)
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
            <label htmlFor="special-image-upload" className="cursor-pointer">
              <div className="flex flex-col items-center space-y-2">
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload image</span>
                <span className="text-xs text-gray-400">PNG, JPG up to 10MB</span>
              </div>
            </label>
          )}
        </div>
      </div>

      {/* Current Special Section */}
      {currentSpecial && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Current Special</h3>
          <div className="border rounded-lg p-4">
            <img
              src={currentSpecial.image_url}
              alt="Current special"
              className="w-full h-48 object-cover rounded-lg mb-2"
            />
            <p className="text-sm text-gray-600">
              Active since: {new Date(currentSpecial.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      )}

      {/* Past Specials Section */}
      {pastSpecials.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Past Specials</h3>
          <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto">
            {pastSpecials.map((special) => (
              <div key={special.id} className="border rounded-lg p-2">
                <img
                  src={special.image_url}
                  alt="Past special"
                  className="w-full h-24 object-cover rounded mb-2"
                />
                <p className="text-xs text-gray-600 mb-2">
                  {new Date(special.created_at).toLocaleDateString()}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAsActive(special.id)}
                  className="w-full text-xs"
                >
                  Use Again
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
