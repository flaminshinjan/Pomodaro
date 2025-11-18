declare global {
  interface Window {
    Spotify: {
      Player: new (options: {
        name: string
        getOAuthToken: (cb: (token: string) => void) => void
        volume?: number
      }) => SpotifyPlayer
    }
  }
}

export interface SpotifyPlayer {
  connect: () => Promise<boolean>
  disconnect: () => void
  addListener: (event: string, callback: (state: any) => void) => void
  removeListener: (event: string, callback: (state: any) => void) => void
  getCurrentState: () => Promise<any>
  setName: (name: string) => Promise<void>
  getVolume: () => Promise<number>
  setVolume: (volume: number) => Promise<void>
  pause: () => Promise<void>
  resume: () => Promise<void>
  togglePlay: () => Promise<void>
  seek: (position_ms: number) => Promise<void>
  previousTrack: () => Promise<void>
  nextTrack: () => Promise<void>
  activateElement: () => Promise<void>
}

export interface SpotifyTrack {
  id: string
  name: string
  artists: Array<{ name: string }>
  album: {
    name: string
    images: Array<{ url: string }>
  }
  duration_ms: number
  uri: string
}

export interface SpotifyPlaylist {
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

export function initializeSpotifyPlayer(
  token: string,
  onReady: (deviceId: string) => void,
  onNotReady: (deviceId: string) => void,
  onPlayerStateChanged: (state: any) => void
): SpotifyPlayer | null {
  if (typeof window === 'undefined' || !window.Spotify) {
    return null
  }

  const player = new window.Spotify.Player({
    name: 'Pomodaro Player',
    getOAuthToken: (cb) => {
      cb(token)
    },
    volume: 0.5,
  })

  player.addListener('ready', ({ device_id }: { device_id: string }) => {
    onReady(device_id)
  })

  player.addListener('not_ready', ({ device_id }: { device_id: string }) => {
    onNotReady(device_id)
  })

  player.addListener('player_state_changed', (state) => {
    onPlayerStateChanged(state)
  })

  player.connect()

  return player
}

