import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PomodoroMode, PomodoroSession, PomodoroStats, BackgroundImage, Task } from './types'
import { format, subDays } from 'date-fns'

interface PomodoroState {
  // Timer state
  mode: PomodoroMode
  timeRemaining: number
  isRunning: boolean
  taskName: string
  selectedTaskId: string | null
  
  // Background
  backgroundImage: BackgroundImage | null
  
  // Tasks
  tasks: Task[]
  
  // Sessions and stats
  sessions: PomodoroSession[]
  stats: PomodoroStats
  
  // Actions
  setMode: (mode: PomodoroMode) => void
  setTimeRemaining: (time: number) => void
  setIsRunning: (running: boolean) => void
  setTaskName: (name: string) => void
  setSelectedTaskId: (taskId: string | null) => void
  resetTimer: () => void
  tick: () => void
  completeSession: () => void
  setBackgroundImage: (image: BackgroundImage | null) => void
  updateStats: () => void
  // Task actions
  addTask: (title: string, estimatedPomodoros?: number) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void
}

const MODE_DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60, // 25 minutes
  shortBreak: 5 * 60, // 5 minutes
  longBreak: 15 * 60, // 15 minutes
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      mode: 'focus',
      timeRemaining: MODE_DURATIONS.focus,
      isRunning: false,
      taskName: '',
      selectedTaskId: null,
      backgroundImage: null,
      tasks: [],
      sessions: [],
      stats: {
        totalSessions: 0,
        totalFocusTime: 0,
        totalBreakTime: 0,
        currentStreak: 0,
        longestStreak: 0,
        sessionsByDate: {},
        focusTimeByDate: {},
      },

      setMode: (mode) => {
        set({
          mode,
          timeRemaining: MODE_DURATIONS[mode],
          isRunning: false,
        })
      },

      setTimeRemaining: (time) => {
        set({ timeRemaining: Math.max(0, time) })
      },

      setIsRunning: (running) => {
        set({ isRunning: running })
      },

      setTaskName: (name) => {
        set({ taskName: name })
      },

      setSelectedTaskId: (taskId) => {
        const task = get().tasks.find(t => t.id === taskId)
        set({ 
          selectedTaskId: taskId,
          taskName: task?.title || ''
        })
      },

      resetTimer: () => {
        const { mode } = get()
        set({
          timeRemaining: MODE_DURATIONS[mode],
          isRunning: false,
        })
      },

      tick: () => {
        const { timeRemaining, isRunning } = get()
        if (!isRunning || timeRemaining <= 0) {
          return
        }

        const newTime = timeRemaining - 1
        set({ timeRemaining: newTime })

        if (newTime === 0) {
          get().completeSession()
        }
      },

      completeSession: () => {
        const { mode, taskName, selectedTaskId } = get()
        const duration = MODE_DURATIONS[mode] - get().timeRemaining
        
        const session: PomodoroSession = {
          id: Date.now().toString(),
          mode,
          duration,
          completedAt: new Date(),
          taskName: taskName || undefined,
        }

        // Update task pomodoros if focus session
        if (mode === 'focus' && selectedTaskId) {
          const task = get().tasks.find(t => t.id === selectedTaskId)
          if (task && !task.completed) {
            const newPomodoros = task.pomodorosCompleted + 1
            get().updateTask(selectedTaskId, { pomodorosCompleted: newPomodoros })
          }
        }

        set((state) => ({
          sessions: [...state.sessions, session],
          isRunning: false,
        }))

        get().updateStats()
      },

      setBackgroundImage: (image) => {
        set({ backgroundImage: image })
      },

      updateStats: () => {
        const { sessions } = get()
        
        // Convert date strings back to Date objects if needed
        const sessionsWithDates = sessions.map((session) => ({
          ...session,
          completedAt: session.completedAt instanceof Date 
            ? session.completedAt 
            : new Date(session.completedAt),
        }))
        
        let totalSessions = sessionsWithDates.length
        let totalFocusTime = 0
        let totalBreakTime = 0
        const sessionsByDate: Record<string, number> = {}
        const focusTimeByDate: Record<string, number> = {}
        
        sessionsWithDates.forEach((session) => {
          const dateKey = format(session.completedAt, 'yyyy-MM-dd')
          sessionsByDate[dateKey] = (sessionsByDate[dateKey] || 0) + 1
          
          if (session.mode === 'focus') {
            totalFocusTime += session.duration
            focusTimeByDate[dateKey] = (focusTimeByDate[dateKey] || 0) + session.duration
          } else {
            totalBreakTime += session.duration
          }
        })

        // Calculate streak
        const sortedSessions = [...sessionsWithDates].sort(
          (a, b) => b.completedAt.getTime() - a.completedAt.getTime()
        )
        
        let currentStreak = 0
        let longestStreak = 0
        let tempStreak = 0
        let lastDate: string | null = null
        const today = format(new Date(), 'yyyy-MM-dd')

        sortedSessions.forEach((session) => {
          const dateKey = format(session.completedAt, 'yyyy-MM-dd')
          
          if (lastDate === null) {
            lastDate = dateKey
            tempStreak = 1
            if (dateKey === today || dateKey === format(subDays(new Date(), 1), 'yyyy-MM-dd')) {
              currentStreak = 1
            }
          } else {
            const daysDiff = Math.floor(
              (new Date(lastDate + 'T00:00:00').getTime() - new Date(dateKey + 'T00:00:00').getTime()) / (1000 * 60 * 60 * 24)
            )
            
            if (daysDiff === 1) {
              tempStreak++
            } else if (daysDiff > 1) {
              longestStreak = Math.max(longestStreak, tempStreak)
              if (lastDate === today) {
                currentStreak = tempStreak
              }
              tempStreak = 1
            }
          }
          
          longestStreak = Math.max(longestStreak, tempStreak)
          lastDate = dateKey
        })

        if (lastDate === today) {
          currentStreak = tempStreak
        } else if (lastDate === format(subDays(new Date(), 1), 'yyyy-MM-dd')) {
          currentStreak = tempStreak
        }

        const lastSession = sortedSessions[0]
        
        set((state) => ({
          stats: {
            totalSessions,
            totalFocusTime,
            totalBreakTime,
            currentStreak,
            longestStreak,
            lastSessionDate: lastSession?.completedAt,
            sessionsByDate,
            focusTimeByDate,
          },
        }))
      },

      // Task management
      addTask: (title, estimatedPomodoros) => {
        const newTask: Task = {
          id: Date.now().toString(),
          title,
          completed: false,
          createdAt: new Date(),
          pomodorosCompleted: 0,
          estimatedPomodoros,
        }
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }))
      },

      updateTask: (id, updates) => {
        set((state) => {
          // Convert date strings back to Date objects if needed
          const tasksWithDates = state.tasks.map((task) => ({
            ...task,
            createdAt: task.createdAt instanceof Date 
              ? task.createdAt 
              : new Date(task.createdAt),
            completedAt: task.completedAt 
              ? (task.completedAt instanceof Date 
                  ? task.completedAt 
                  : new Date(task.completedAt))
              : undefined,
          }))

          return {
            tasks: tasksWithDates.map((task) =>
              task.id === id
                ? {
                    ...task,
                    ...updates,
                    completedAt: updates.completed 
                      ? (updates.completedAt || new Date())
                      : updates.completed === false
                      ? undefined
                      : task.completedAt,
                  }
                : task
            ),
          }
        })
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        }))
      },

      toggleTaskComplete: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        if (task) {
          get().updateTask(id, { completed: !task.completed })
        }
      },
    }),
    {
      name: 'pomodoro-storage',
    }
  )
)

