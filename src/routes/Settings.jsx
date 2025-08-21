import React, { useState } from 'react'
import { useTasks } from '../state/TasksContext.jsx'

const Settings = () => {
  const { tasks } = useTasks()
  const [exported, setExported] = useState('')

  function handleExport() {
    setExported(JSON.stringify(tasks, null, 2))
  }

  function handleImport() {
    try {
      const parsed = JSON.parse(exported)
      if (!Array.isArray(parsed)) return alert('Invalid JSON')
      localStorage.setItem('tasks_v1', JSON.stringify(parsed))
      window.location.reload()
    } catch (e) {
      alert('Invalid JSON')
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded border border-gray-200 dark:border-gray-800 p-4">
        <h2 className="font-semibold mb-2">Backup</h2>
        <button className="rounded bg-blue-600 text-white px-3 py-1" onClick={handleExport}>Export tasks</button>
        <textarea className="mt-2 w-full h-48 rounded border border-gray-300 dark:border-gray-700 bg-transparent p-2"
          value={exported} onChange={e => setExported(e.target.value)} placeholder="JSON will appear here…" />
        <div className="flex gap-2 mt-2">
          <button className="rounded bg-green-600 text-white px-3 py-1" onClick={handleImport}>Import</button>
        </div>
      </div>
    </div>
  )
}

export default Settings

