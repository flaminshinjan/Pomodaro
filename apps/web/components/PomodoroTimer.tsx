'use client'

import { useEffect, useCallback } from 'react'
import { usePomodoroStore } from '@pomodaro/store'
import { Play, Pause, RotateCcw, Settings, BarChart3 } from 'lucide-react'
import { formatTime } from '@/lib/utils'

interface PomodoroTimerProps {
  onBackgroundClick: () => void
  onStatsClick: () => void
}

export function PomodoroTimer({ onBackgroundClick, onStatsClick }: PomodoroTimerProps) {
  const {
    mode,
    timeRemaining,
    isRunning,
    taskName,
    backgroundImage,
    setMode,
    setIsRunning,
    setTaskName,
    resetTimer,
    tick,
    stats,
  } = usePomodoroStore()

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      tick()
    }, 1000)

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning])

  // Notification when timer completes
  useEffect(() => {
    if (timeRemaining === 0 && !isRunning) {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pomodoro Complete!', {
          body: `Your ${mode} session has finished!`,
          icon: '/favicon.ico',
        })
      }
    }
  }, [timeRemaining, isRunning, mode])

  const handleStart = useCallback(() => {
    setIsRunning(!isRunning)
  }, [isRunning, setIsRunning])

  const handleModeChange = useCallback((newMode: typeof mode) => {
    if (!isRunning) {
      setMode(newMode)
    }
  }, [isRunning, setMode])

  const backgroundStyle = backgroundImage
    ? {
        backgroundImage: `url(${backgroundImage.urls.regular})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center p-4 lg:p-8 transition-all duration-500"
      style={backgroundStyle}
    >
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/50 backdrop-blur-[2px]" />
      
      {/* Header */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col sm:flex-row justify-between items-start mb-6 lg:mb-8 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1 tracking-tight">Pomodaro</h1>
          <p className="text-white/70 text-xs lg:text-sm">by GRIDFITI</p>
        </div>
        <p className="text-white/80 text-xs lg:text-sm italic max-w-xs text-right">The sky is not the limit, your mind is</p>
      </div>

      {/* Main Timer Section */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        {/* Current Task Display */}
        {taskName && (
          <div className="mb-6 px-6 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl shadow-lg">
            <p className="text-white text-lg font-medium text-center">{taskName}</p>
          </div>
        )}

        {/* Mode Selection */}
        <div className="flex gap-2 lg:gap-3 mb-6">
          {(['focus', 'shortBreak', 'longBreak'] as const).map((m) => (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              disabled={isRunning}
              className={`
                px-4 lg:px-6 py-2 rounded-xl font-medium transition-all text-sm lg:text-base
                ${
                  mode === m
                    ? 'bg-primary text-white shadow-lg shadow-primary/50 scale-105'
                    : 'bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 hover:scale-105'
                }
                ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {m === 'focus' ? 'Focus' : m === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </button>
          ))}
        </div>

        {/* Progress Dots */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((dot) => (
            <div
              key={dot}
              className={`w-2 h-2 rounded-full transition-all ${
                dot === 1 ? 'bg-white w-3 h-3 shadow-lg' : 'bg-white/40'
              }`}
            />
          ))}
        </div>

        {/* Timer Display */}
        <div className="mb-8 lg:mb-12">
          <div className="text-6xl lg:text-8xl font-bold text-white drop-shadow-2xl tracking-tight">
            {formatTime(timeRemaining)}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            onClick={handleStart}
            className="bg-primary hover:bg-primary-dark text-white px-6 lg:px-8 py-3 rounded-xl font-semibold text-base lg:text-lg shadow-xl shadow-primary/30 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Start
              </>
            )}
          </button>

          <button
            onClick={resetTimer}
            disabled={isRunning}
            className="bg-white/10 backdrop-blur-md border border-white/20 text-white p-3 rounded-xl hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 w-full max-w-4xl flex justify-between items-center mt-6 lg:mt-8">
        <div className="flex gap-4">
          <button
            onClick={onBackgroundClick}
            className="p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white/80 hover:text-white hover:bg-white/20 transition-all"
            title="Change background"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
            <span className="text-xl lg:text-2xl">🔥</span>
            <span className="font-semibold text-white">{stats.currentStreak}</span>
          </div>
          <button
            onClick={onStatsClick}
            className="p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white/80 hover:text-white hover:bg-white/20 transition-all"
            title="View statistics"
          >
            <BarChart3 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

