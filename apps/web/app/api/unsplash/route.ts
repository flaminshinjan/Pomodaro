import { NextRequest, NextResponse } from 'next/server'
import { createApi } from 'unsplash-js'

const accessKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY || ''

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('query') || 'nature'
  const page = parseInt(searchParams.get('page') || '1')

  try {
    const unsplash = createApi({ accessKey })
    const result = await unsplash.search.getPhotos({
      query,
      page,
      perPage: 20,
      orientation: 'landscape',
    })

    if (result.type === 'success') {
      return NextResponse.json({
        success: true,
        results: result.response.results.map((photo) => ({
          id: photo.id,
          urls: {
            raw: photo.urls.raw,
            full: photo.urls.full,
            regular: photo.urls.regular,
            small: photo.urls.small,
            thumb: photo.urls.thumb,
          },
          description: photo.description || null,
          user: {
            name: photo.user.name,
            username: photo.user.username,
          },
        })),
        total: result.response.total,
        totalPages: result.response.total_pages,
      })
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch images' },
      { status: 500 }
    )
  } catch (error) {
    console.error('Unsplash API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

