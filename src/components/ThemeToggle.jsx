import React, { useEffect, useState } from 'react'

function getInitialTheme() {
  if (typeof localStorage !== 'undefined' && localStorage.theme) {
    return localStorage.theme
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

const ThemeToggle = () => {
  const [theme, setTheme] = useState(getInitialTheme())

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.theme = theme
  }, [theme])

  return (
    <button
      className="px-2 py-1 text-sm rounded border border-gray-300 dark:border-gray-700"
      onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}

export default ThemeToggle

