# Spotify Integration Setup

## Prerequisites

1. **Spotify Premium Account**: The Web Playback SDK requires a Spotify Premium subscription
2. **Spotify Developer Account**: Create one at https://developer.spotify.com/dashboard

## Setup Steps

### 1. Create a Spotify App

1. Go to https://developer.spotify.com/dashboard
2. Click "Create an app"
3. Fill in:
   - App name: "Pomodaro"
   - App description: "Pomodoro timer with Spotify integration"
   - Redirect URI: `http://localhost:3000/api/spotify/callback` (for development)
4. Save and note your **Client ID** and **Client Secret**

### 2. Configure Environment Variables

Add to `apps/web/.env.local`:

```env
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=407200dce4b24ca3bf7e0d229b0fc75b
SPOTIFY_CLIENT_SECRET=your_client_secret_here
NEXT_PUBLIC_SPOTIFY_REDIRECT_URI=http://localhost:3000/api/spotify/callback
```

**Important**: 
- For production, update `NEXT_PUBLIC_SPOTIFY_REDIRECT_URI` to your production URL
- Add the production redirect URI in your Spotify app settings

### 3. Features

- ✅ Connect to Spotify account
- ✅ Browse your playlists
- ✅ Play/pause tracks
- ✅ Skip to next/previous track
- ✅ Volume control
- ✅ Auto-pause on breaks (short break and long break modes)
- ✅ View currently playing track

### 4. Usage

1. Click "Connect Spotify" button (bottom right)
2. Authorize the app with your Spotify account
3. Browse playlists by clicking "Playlists" in the player
4. Select a playlist and click any track to play
5. Use the player controls to manage playback

### 5. Notes

- The player automatically pauses when you enter break mode
- You need Spotify Premium to use the Web Playback SDK
- The player appears as "Pomodaro Player" in your Spotify Connect devices

## Troubleshooting

- **"Not connected"**: Make sure you have Spotify Premium and have authorized the app
- **Token expired**: Log out and reconnect to refresh your token
- **Playback not starting**: Check that your browser allows autoplay and that you're using a supported browser (Chrome, Firefox, Safari, Edge)

