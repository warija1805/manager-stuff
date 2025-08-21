import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import ThemeToggle from './components/ThemeToggle.jsx'

const App = () => {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <h1 className="font-semibold">Task Manager</h1>
          <nav className="flex items-center gap-4">
            <NavLink to="/" end className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'bg-gray-200 dark:bg-gray-800' : ''}`}>Dashboard</NavLink>
            <NavLink to="/tasks" className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'bg-gray-200 dark:bg-gray-800' : ''}`}>Tasks</NavLink>
            {/* <NavLink to="/settings" className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'bg-gray-200 dark:bg-gray-800' : ''}`}>Settings</NavLink> */}
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 flex-1">
        <Outlet />
      </main>
    </div>
  )
}

export default App