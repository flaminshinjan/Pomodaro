'use client'

import { useState, useEffect } from 'react'
import { useSpotifyStore } from '@pomodaro/store'
import { X, Music, Loader2, Play } from 'lucide-react'
import Image from 'next/image'

interface SpotifyPlaylistBrowserProps {
  onClose: () => void
}

interface Playlist {
  id: string
  name: string
  description?: string
  images: Array<{ url: string }>
  tracks: {
    total: number
  }
  owner: {
    display_name: string
  }
}

export function SpotifyPlaylistBrowser({ onClose }: SpotifyPlaylistBrowserProps) {
  const { accessToken, setSelectedPlaylistId, selectedPlaylistId } = useSpotifyStore()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null)
  const [tracks, setTracks] = useState<any[]>([])
  const [loadingTracks, setLoadingTracks] = useState(false)

  useEffect(() => {
    if (!accessToken) return

    setLoading(true)
    fetch(`/api/spotify/playlists?token=${accessToken}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.items) {
          setPlaylists(data.items)
        }
      })
      .catch((error) => {
        console.error('Error fetching playlists:', error)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [accessToken])

  const handlePlaylistClick = async (playlist: Playlist) => {
    setSelectedPlaylist(playlist)
    setLoadingTracks(true)
    setSelectedPlaylistId(playlist.id)

    try {
      const response = await fetch(`/api/spotify/playlist/${playlist.id}?token=${accessToken}`)
      const data = await response.json()
      if (data.items) {
        setTracks(data.items.map((item: any) => item.track).filter((t: any) => t))
      }
    } catch (error) {
      console.error('Error fetching tracks:', error)
    } finally {
      setLoadingTracks(false)
    }
  }

  const handlePlayTrack = async (trackUri: string) => {
    if (!accessToken) return

    const { deviceId } = useSpotifyStore.getState()
    
    try {
      const url = deviceId 
        ? `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`
        : 'https://api.spotify.com/v1/me/player/play'
        
      await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uris: [trackUri],
        }),
      })
      onClose()
    } catch (error) {
      console.error('Error playing track:', error)
    }
  }

  const handlePlayPlaylist = async (playlistUri: string) => {
    if (!accessToken) return

    const { deviceId } = useSpotifyStore.getState()
    
    try {
      const url = deviceId 
        ? `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`
        : 'https://api.spotify.com/v1/me/player/play'
        
      await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          context_uri: playlistUri,
        }),
      })
      onClose()
    } catch (error) {
      console.error('Error playing playlist:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative z-10 bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Music className="w-6 h-6 text-[#1DB954]" />
            Your Playlists
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Playlist List */}
          <div className="w-1/3 border-r border-gray-800 overflow-y-auto p-4">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-[#1DB954]" />
              </div>
            ) : playlists.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No playlists found</p>
            ) : (
              <div className="space-y-2">
                {playlists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className={`
                      w-full p-3 rounded-lg transition-all
                      ${selectedPlaylistId === playlist.id
                        ? 'bg-[#1DB954]/20 border-2 border-[#1DB954]'
                        : 'bg-gray-800 hover:bg-gray-700 border-2 border-transparent'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handlePlaylistClick(playlist)}
                        className="flex items-center gap-3 flex-1 text-left min-w-0"
                      >
                        {playlist.images[0] && (
                          <img
                            src={playlist.images[0].url}
                            alt={playlist.name}
                            className="w-12 h-12 rounded object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{playlist.name}</p>
                          <p className="text-gray-400 text-xs">
                            {playlist.tracks.total} tracks
                          </p>
                        </div>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePlayPlaylist(`spotify:playlist:${playlist.id}`)
                        }}
                        className="p-2 bg-[#1DB954] hover:bg-[#1ed760] rounded-lg transition-all"
                        title="Play playlist"
                      >
                        <Play className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tracks List */}
          <div className="flex-1 overflow-y-auto p-4">
            {selectedPlaylist ? (
              <>
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white mb-2">{selectedPlaylist.name}</h3>
                  {selectedPlaylist.description && (
                    <p className="text-gray-400 text-sm">{selectedPlaylist.description}</p>
                  )}
                </div>
                {loadingTracks ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-[#1DB954]" />
                  </div>
                ) : tracks.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No tracks found</p>
                ) : (
                  <div className="space-y-2">
                    {tracks.map((track) => (
                      <button
                        key={track.id}
                        onClick={() => handlePlayTrack(track.uri)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all text-left"
                      >
                        {track.album?.images[0] && (
                          <img
                            src={track.album.images[0].url}
                            alt={track.album.name}
                            className="w-12 h-12 rounded object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{track.name}</p>
                          <p className="text-gray-400 text-sm truncate">
                            {track.artists.map((a: any) => a.name).join(', ')}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400">Select a playlist to view tracks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

