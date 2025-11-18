export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak'

export interface PomodoroSession {
  id: string
  mode: PomodoroMode
  duration: number // in seconds
  completedAt: Date
  taskName?: string
}

export interface PomodoroStats {
  totalSessions: number
  totalFocusTime: number // in seconds
  totalBreakTime: number // in seconds
  currentStreak: number
  longestStreak: number
  lastSessionDate?: Date
  sessionsByDate: Record<string, number> // date string -> count
  focusTimeByDate: Record<string, number> // date string -> seconds
}

export interface BackgroundImage {
  id: string
  urls: {
    raw: string
    full: string
    regular: string
    small: string
    thumb: string
  }
  description?: string
  user: {
    name: string
    username: string
  }
}

export interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: Date
  completedAt?: Date
  pomodorosCompleted: number
  estimatedPomodoros?: number
}

