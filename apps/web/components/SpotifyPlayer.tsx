'use client'

import { useEffect, useState, useRef } from 'react'
import { useSpotifyStore } from '@pomodaro/store'
import { usePomodoroStore } from '@pomodaro/store'
import { initializeSpotifyPlayer } from '@/lib/spotify'
import { Play, Pause, SkipForward, SkipBack, Volume2, Music, X } from 'lucide-react'
import { SpotifyPlaylistBrowser } from './SpotifyPlaylistBrowser'

export function SpotifyPlayer() {
  const {
    accessToken,
    deviceId,
    isConnected,
    isPlaying,
    currentTrack,
    volume,
    setDeviceId,
    setIsConnected,
    setIsPlaying,
    setCurrentTrack,
    setVolume,
    setAccessToken,
    setRefreshToken,
    setTokenExpiresAt,
    logout,
  } = useSpotifyStore()

  const { mode, isRunning } = usePomodoroStore()
  const [showPlaylists, setShowPlaylists] = useState(false)
  const playerRef = useRef<any>(null)

  // Handle URL tokens from OAuth callback
  useEffect(() => {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)
    const token = params.get('spotify_token')
    const refresh = params.get('spotify_refresh')
    const expires = params.get('spotify_expires')

    if (token && refresh && expires) {
      setAccessToken(token)
      setRefreshToken(refresh)
      setTokenExpiresAt(parseInt(expires))
      
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [setAccessToken, setRefreshToken, setTokenExpiresAt])

  // Initialize player when token is available
  useEffect(() => {
    if (!accessToken || typeof window === 'undefined' || !window.Spotify) return

    const player = initializeSpotifyPlayer(
      accessToken,
      (deviceId) => {
        setDeviceId(deviceId)
        setIsConnected(true)
      },
      (deviceId) => {
        setIsConnected(false)
      },
      (state) => {
        if (state) {
          setIsPlaying(!state.paused)
          const track = state.track_window.current_track
          setCurrentTrack({
            id: track.id,
            name: track.name,
            artist: track.artists.map((a: any) => a.name).join(', '),
            album: track.album.name,
            image: track.album.images[0]?.url || '',
            duration: track.duration_ms,
            position: state.position,
          })
        } else {
          setIsPlaying(false)
        }
      }
    )

    playerRef.current = player

    return () => {
      if (player) {
        player.disconnect()
      }
    }
  }, [accessToken, setDeviceId, setIsConnected, setIsPlaying, setCurrentTrack])

  // Auto-pause on breaks
  useEffect(() => {
    if (playerRef.current && (mode === 'shortBreak' || mode === 'longBreak') && isRunning) {
      playerRef.current.pause()
    }
  }, [mode, isRunning])

  const handlePlayPause = async () => {
    if (!playerRef.current) return
    await playerRef.current.togglePlay()
  }

  const handleNext = async () => {
    if (!playerRef.current) return
    await playerRef.current.nextTrack()
  }

  const handlePrevious = async () => {
    if (!playerRef.current) return
    await playerRef.current.previousTrack()
  }

  const handleVolumeChange = async (newVolume: number) => {
    setVolume(newVolume)
    if (playerRef.current) {
      await playerRef.current.setVolume(newVolume)
    }
  }

  const handleLogin = () => {
    window.location.href = '/api/spotify/auth'
  }

  if (!accessToken) {
    return (
      <div className="fixed bottom-4 right-4 z-30">
        <button
          onClick={handleLogin}
          className="flex items-center gap-2 bg-[#1DB954] hover:bg-[#1ed760] text-white px-4 py-2 rounded-xl font-medium transition-all shadow-lg hover:scale-105"
        >
          <Music className="w-5 h-5" />
          Connect Spotify
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="fixed bottom-4 right-4 z-30 w-80 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-[#1DB954]" />
            <span className="text-white font-semibold text-sm">Spotify</span>
            {isConnected && (
              <span className="w-2 h-2 bg-[#1DB954] rounded-full animate-pulse" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPlaylists(true)}
              className="text-white/80 hover:text-white transition-colors text-xs"
            >
              Playlists
            </button>
            <button
              onClick={logout}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {currentTrack && (
          <div className="mb-3">
            <div className="flex items-center gap-3 mb-2">
              {currentTrack.image && (
                <img
                  src={currentTrack.image}
                  alt={currentTrack.album}
                  className="w-12 h-12 rounded-lg object-cover"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate">{currentTrack.name}</p>
                <p className="text-white/60 text-xs truncate">{currentTrack.artist}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={handlePrevious}
            disabled={!isConnected}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlayPause}
            disabled={!isConnected}
            className="flex-1 py-2 bg-[#1DB954] hover:bg-[#1ed760] text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span className="text-sm">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={handleNext}
            disabled={!isConnected}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-white/60" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
            className="flex-1 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#1DB954]"
          />
          <span className="text-white/60 text-xs w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      {showPlaylists && (
        <SpotifyPlaylistBrowser onClose={() => setShowPlaylists(false)} />
      )}
    </>
  )
}

