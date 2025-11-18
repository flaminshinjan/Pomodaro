'use client'

import { PomodoroTimer } from '@/components/PomodoroTimer'
import { BackgroundSelector } from '@/components/BackgroundSelector'
import { StatsPanel } from '@/components/StatsPanel'
import { TaskList } from '@/components/TaskList'
import { SpotifyPlayer } from '@/components/SpotifyPlayer'
import { useState, useEffect } from 'react'

export default function Home() {
  const [showBackgroundSelector, setShowBackgroundSelector] = useState(false)
  const [showStats, setShowStats] = useState(false)

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="relative min-h-screen flex">
        {/* Left Sidebar - Task List */}
        <div className="hidden lg:block fixed left-0 top-0 bottom-0 w-80 p-6 z-20">
          <div className="h-full pt-20">
            <TaskList />
          </div>
        </div>

        {/* Main Content - Timer */}
        <div className="flex-1 lg:ml-80">
          <PomodoroTimer 
            onBackgroundClick={() => setShowBackgroundSelector(true)}
            onStatsClick={() => setShowStats(true)}
          />
        </div>

        {/* Mobile Task List - Bottom Sheet */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 max-h-[50vh] overflow-y-auto">
          <TaskList />
        </div>
      </div>
      
      {showBackgroundSelector && (
        <BackgroundSelector onClose={() => setShowBackgroundSelector(false)} />
      )}
      
      {showStats && (
        <StatsPanel onClose={() => setShowStats(false)} />
      )}

      <SpotifyPlayer />
    </main>
  )
}

