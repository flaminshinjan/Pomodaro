'use client'

import { useState, useEffect, useCallback } from 'react'
import { usePomodoroStore } from '@pomodaro/store'
import type { BackgroundImage } from '@pomodaro/store'
import { X, Search, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface BackgroundSelectorProps {
  onClose: () => void
}

export function BackgroundSelector({ onClose }: BackgroundSelectorProps) {
  const { backgroundImage, setBackgroundImage } = usePomodoroStore()
  const [searchQuery, setSearchQuery] = useState('nature')
  const [images, setImages] = useState<BackgroundImage[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)

  const searchImages = useCallback(async (query: string, pageNum: number = 1) => {
    if (!query.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`/api/unsplash?query=${encodeURIComponent(query)}&page=${pageNum}`)
      const data = await response.json()

      if (data.success) {
        const mappedImages: BackgroundImage[] = data.results.map((photo: any) => ({
          id: photo.id,
          urls: {
            raw: photo.urls.raw,
            full: photo.urls.full,
            regular: photo.urls.regular,
            small: photo.urls.small,
            thumb: photo.urls.thumb,
          },
          description: photo.description || undefined,
          user: {
            name: photo.user.name,
            username: photo.user.username,
          },
        }))

        if (pageNum === 1) {
          setImages(mappedImages)
        } else {
          setImages((prev) => [...prev, ...mappedImages])
        }
      }
    } catch (error) {
      console.error('Error fetching images:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    searchImages(searchQuery, 1)
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    searchImages(searchQuery, 1)
  }

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    searchImages(searchQuery, nextPage)
  }

  const handleSelectImage = (image: BackgroundImage) => {
    setBackgroundImage(image)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative z-10 bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold text-white">Select Background</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-gray-800">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for images..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
            </button>
          </form>
        </div>

        {/* Images Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && images.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : images.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              No images found. Try a different search term.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image) => (
                  <button
                    key={image.id}
                    onClick={() => handleSelectImage(image)}
                    className={`
                      relative aspect-video rounded-lg overflow-hidden group
                      transition-all hover:scale-105
                      ${backgroundImage?.id === image.id ? 'ring-4 ring-primary' : ''}
                    `}
                  >
                    <Image
                      src={image.urls.small}
                      alt={image.description || 'Background image'}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-xs truncate">{image.user.name}</p>
                    </div>
                  </button>
                ))}
              </div>
              
              {!loading && (
                <div className="mt-6 text-center">
                  <button
                    onClick={handleLoadMore}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

