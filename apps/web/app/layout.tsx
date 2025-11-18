import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Pomodaro - Focus Timer',
  description: 'A beautiful Pomodoro timer with Unsplash backgrounds',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://sdk.scdn.co/spotify-player.js"></script>
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}

