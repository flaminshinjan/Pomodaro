'use client'

import { useState } from 'react'
import { usePomodoroStore } from '@pomodaro/store'
import { Plus, Check, X, Trash2, Clock } from 'lucide-react'

export function TaskList() {
  const { tasks, selectedTaskId, addTask, deleteTask, toggleTaskComplete, setSelectedTaskId } = usePomodoroStore()
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const activeTasks = tasks.filter(t => !t.completed)
  const completedTasks = tasks.filter(t => t.completed)

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim())
      setNewTaskTitle('')
      setIsAdding(false)
    }
  }

  return (
    <div className="w-full bg-white/10 backdrop-blur-xl rounded-2xl lg:rounded-3xl p-4 lg:p-6 border border-white/20 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl lg:text-2xl font-bold text-white tracking-tight">Tasks</h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-2 bg-primary hover:bg-primary-dark rounded-xl transition-all hover:scale-110 active:scale-95 shadow-lg shadow-primary/30"
        >
          <Plus className="w-5 h-5 text-white" />
        </button>
      </div>

      {isAdding && (
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTask()
              if (e.key === 'Escape') {
                setIsAdding(false)
                setNewTaskTitle('')
              }
            }}
            placeholder="Add a new task..."
            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          <button
            onClick={handleAddTask}
            className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors"
          >
            Add
          </button>
        </div>
      )}

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {activeTasks.length === 0 && completedTasks.length === 0 && (
          <p className="text-white/60 text-center py-8">No tasks yet. Add one to get started!</p>
        )}

        {activeTasks.map((task) => (
          <div
            key={task.id}
            onClick={() => setSelectedTaskId(task.id)}
            className={`
              group flex items-center gap-3 p-3 lg:p-4 rounded-xl cursor-pointer transition-all
              ${selectedTaskId === task.id 
                ? 'bg-primary/30 border-2 border-primary shadow-lg shadow-primary/20' 
                : 'bg-white/5 border-2 border-transparent hover:bg-white/10 hover:border-white/20'
              }
            `}
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleTaskComplete(task.id)
              }}
              className={`
                flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all hover:scale-110
                ${task.completed 
                  ? 'bg-primary border-primary shadow-md' 
                  : 'border-white/40 hover:border-primary hover:bg-primary/20'
                }
              `}
            >
              {task.completed && <Check className="w-3 h-3 text-white" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <p className={`text-white font-medium ${task.completed ? 'line-through opacity-60' : ''}`}>
                {task.title}
              </p>
              {task.estimatedPomodoros && (
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-300"
                      style={{ 
                        width: `${Math.min((task.pomodorosCompleted / task.estimatedPomodoros) * 100, 100)}%` 
                      } as React.CSSProperties}
                    />
                  </div>
                  <span className="text-xs text-white/60 font-medium">
                    {task.pomodorosCompleted}/{task.estimatedPomodoros}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation()
                deleteTask(task.id)
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
            </button>
          </div>
        ))}

        {completedTasks.length > 0 && (
          <>
            <div className="pt-4 mt-4 border-t border-white/10">
              <p className="text-white/60 text-sm mb-2">Completed ({completedTasks.length})</p>
            </div>
            {completedTasks.map((task) => (
              <div
                key={task.id}
                className="group flex items-center gap-3 p-3 rounded-lg bg-white/5 border-2 border-transparent opacity-60"
              >
                <button
                  onClick={() => toggleTaskComplete(task.id)}
                  className="flex-shrink-0 w-5 h-5 rounded border-2 bg-primary border-primary flex items-center justify-center"
                >
                  <Check className="w-3 h-3 text-white" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-white line-through">{task.title}</p>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

