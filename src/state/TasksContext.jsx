import React, { createContext, useCallback, useEffect, useMemo, useReducer, useState } from 'react'

const TasksContext = createContext(null)

const initialState = {
  tasks: [],
  categories: ['Personal', 'Work', 'Errands'],
  loading: false,
  error: null,
}

function tasksReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: null }
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, tasks: action.payload }
    case 'LOAD_ERROR':
      return { ...state, loading: false, error: action.payload }
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] }
    case 'UPDATE_TASK': {
      const updated = state.tasks.map(t => t.id === action.payload.id ? action.payload : t)
      return { ...state, tasks: updated }
    }
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) }
    case 'REORDER_TASKS':
      return { ...state, tasks: action.payload }
    default:
      return state
  }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem('tasks_v1')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveToLocalStorage(tasks) {
  try {
    localStorage.setItem('tasks_v1', JSON.stringify(tasks))
  } catch {
    // ignore
  }
}

export function TasksProvider({ children }) {
  const [state, dispatch] = useReducer(tasksReducer, initialState)

  // mimic API integration: load and save
  useEffect(() => {
    dispatch({ type: 'LOAD_START' })
    const controller = new AbortController()

    async function load() {
      try {
        const local = loadFromLocalStorage()
        if (local.length > 0) {
          dispatch({ type: 'LOAD_SUCCESS', payload: local })
          return
        }

        const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=10', {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('Failed to fetch tasks')
        const data = await res.json()
        const seeded = data.map(item => ({
          id: crypto.randomUUID(),
          title: item.title,
          description: '',
          category: ['Personal','Work','Errands'][Math.floor(Math.random()*3)],
          priority: ['High','Medium','Low'][Math.floor(Math.random()*3)],
          dueDate: new Date(Date.now() + Math.floor(Math.random()*14)*24*60*60*1000).toISOString().slice(0,10),
          completed: Boolean(item.completed),
          createdAt: new Date().toISOString(),
        }))
        dispatch({ type: 'LOAD_SUCCESS', payload: seeded })
      } catch (e) {
        if (e.name === 'AbortError') return
        dispatch({ type: 'LOAD_ERROR', payload: e.message || 'Unknown error' })
      }
    }

    load()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (!state.loading) {
      saveToLocalStorage(state.tasks)
    }
  }, [state.tasks, state.loading])

  const addTask = useCallback(task => {
    const withId = { ...task, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    dispatch({ type: 'ADD_TASK', payload: withId })
    return withId
  }, [])

  const updateTask = useCallback(task => {
    dispatch({ type: 'UPDATE_TASK', payload: task })
  }, [])

  const deleteTask = useCallback(taskId => {
    dispatch({ type: 'DELETE_TASK', payload: taskId })
  }, [])

  const reorderTasks = useCallback(nextOrder => {
    dispatch({ type: 'REORDER_TASKS', payload: nextOrder })
  }, [])

  const value = useMemo(() => ({
    ...state,
    addTask,
    updateTask,
    deleteTask,
    reorderTasks,
  }), [state, addTask, updateTask, deleteTask, reorderTasks])

  return (
    <TasksContext.Provider value={value}>
      {children}
    </TasksContext.Provider>
  )
}

export function useTasks() {
  const ctx = React.useContext(TasksContext)
  if (!ctx) throw new Error('useTasks must be used within TasksProvider')
  return ctx
}

