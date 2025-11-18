import { createApi } from 'unsplash-js'

const accessKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY || ''

export const unsplash = createApi({
  accessKey,
})

export interface UnsplashPhoto {
  id: string
  urls: {
    raw: string
    full: string
    regular: string
    small: string
    thumb: string
  }
  description?: string | null
  user: {
    name: string
    username: string
  }
}

