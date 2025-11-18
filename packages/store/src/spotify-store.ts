import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SpotifyState {
  accessToken: string | null
  refreshToken: string | null
  tokenExpiresAt: number | null
  deviceId: string | null
  isConnected: boolean
  isPlaying: boolean
  currentTrack: {
    id: string
    name: string
    artist: string
    album: string
    image: string
    duration: number
    position: number
  } | null
  selectedPlaylistId: string | null
  volume: number

  setAccessToken: (token: string | null) => void
  setRefreshToken: (token: string | null) => void
  setTokenExpiresAt: (expiresAt: number | null) => void
  setDeviceId: (deviceId: string | null) => void
  setIsConnected: (connected: boolean) => void
  setIsPlaying: (playing: boolean) => void
  setCurrentTrack: (track: SpotifyState['currentTrack']) => void
  setSelectedPlaylistId: (playlistId: string | null) => void
  setVolume: (volume: number) => void
  logout: () => void
}

export const useSpotifyStore = create<SpotifyState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      tokenExpiresAt: null,
      deviceId: null,
      isConnected: false,
      isPlaying: false,
      currentTrack: null,
      selectedPlaylistId: null,
      volume: 0.5,

      setAccessToken: (token) => set({ accessToken: token }),
      setRefreshToken: (token) => set({ refreshToken: token }),
      setTokenExpiresAt: (expiresAt) => set({ tokenExpiresAt: expiresAt }),
      setDeviceId: (deviceId) => set({ deviceId }),
      setIsConnected: (connected) => set({ isConnected: connected }),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      setCurrentTrack: (track) => set({ currentTrack: track }),
      setSelectedPlaylistId: (playlistId) => set({ selectedPlaylistId: playlistId }),
      setVolume: (volume) => set({ volume }),
      logout: () => set({
        accessToken: null,
        refreshToken: null,
        tokenExpiresAt: null,
        deviceId: null,
        isConnected: false,
        isPlaying: false,
        currentTrack: null,
        selectedPlaylistId: null,
      }),
    }),
    {
      name: 'spotify-storage',
    }
  )
)

