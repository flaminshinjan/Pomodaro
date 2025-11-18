import { NextRequest, NextResponse } from 'next/server'

const SPOTIFY_CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || '407200dce4b24ca3bf7e0d229b0fc75b'
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || ''
const REDIRECT_URI = process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api/spotify/callback'
    : 'http://localhost:3000/api/spotify/callback')

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const error = request.nextUrl.searchParams.get('error')

  if (error) {
    return NextResponse.redirect(`/?error=${error}`)
  }

  if (!code) {
    return NextResponse.redirect('/?error=no_code')
  }

  try {
    // Exchange code for access token
    const authString = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')
    
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${authString}`,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.redirect(`/?error=${data.error || 'token_error'}`)
    }

    // Redirect to home with token in URL (we'll handle it client-side)
    const redirectUrl = new URL('/', request.url)
    redirectUrl.searchParams.set('spotify_token', data.access_token)
    if (data.refresh_token) {
      redirectUrl.searchParams.set('spotify_refresh', data.refresh_token)
    }
    redirectUrl.searchParams.set('spotify_expires', String(Date.now() + data.expires_in * 1000))

    return NextResponse.redirect(redirectUrl.toString())
  } catch (error) {
    console.error('Spotify callback error:', error)
    return NextResponse.redirect('/?error=callback_error')
  }
}

