import React, { useMemo } from 'react'
import { useTasks } from '../state/TasksContext.jsx'

function percent(numerator, denominator) {
  if (denominator === 0) return 0
  return Math.round((numerator / denominator) * 100)
}

const Dashboard = () => {
  const { tasks, loading, error } = useTasks()

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.completed).length
    const overdue = tasks.filter(t => t.dueDate && !t.completed && new Date(t.dueDate) < new Date()).length
    const byPriority = ['High', 'Medium', 'Low'].map(level => ({
      level,
      count: tasks.filter(t => t.priority === level).length,
    }))
    return { total, completed, overdue, byPriority, pct: percent(completed, total) }
  }, [tasks])

  if (loading) return <div>Loading dashboard…</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded border border-gray-200 dark:border-gray-800 p-4">
        <h2 className="font-semibold mb-2">Progress</h2>
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded">
          <div
            className="h-3 bg-blue-600 rounded"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{stats.completed}/{stats.total} completed</p>
      </section>

      <section className="rounded border border-gray-200 dark:border-gray-800 p-4">
        <h2 className="font-semibold mb-2">At a glance</h2>
        <ul className="space-y-1 text-sm">
          <li>Total: {stats.total}</li>
          <li>Completed: {stats.completed}</li>
          <li>Overdue: {stats.overdue}</li>
        </ul>
      </section>

      <section className="rounded border border-gray-200 dark:border-gray-800 p-4 md:col-span-2">
        <h2 className="font-semibold mb-2">By Priority</h2>
        <div className="flex gap-4">
          {stats.byPriority.map(p => (
            <div key={p.level} className="flex-1">
              <div className="text-sm text-gray-600 dark:text-gray-400">{p.level}</div>
              <div className="text-2xl font-semibold">{p.count}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Dashboard

