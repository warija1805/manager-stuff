import React, { useMemo, useState } from 'react'
import { useTasks } from '../state/TasksContext.jsx'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  return (
    <li ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </li>
  )
}

const defaultNewTask = {
  title: '',
  description: '',
  category: 'Personal',
  priority: 'Medium',
  dueDate: '',
  completed: false,
}

const Tasks = () => {
  const { tasks, categories, addTask, updateTask, deleteTask, reorderTasks, loading, error } = useTasks()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [priority, setPriority] = useState('all')
  const [newTask, setNewTask] = useState(defaultNewTask)

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      if (query && !(`${t.title} ${t.description}`.toLowerCase().includes(query.toLowerCase()))) return false
      if (status !== 'all' && (status === 'completed') !== Boolean(t.completed)) return false
      if (category !== 'all' && t.category !== category) return false
      if (priority !== 'all' && t.priority !== priority) return false
      return true
    })
  }, [tasks, query, status, category, priority])

  function handleAddTask(e) {
    e.preventDefault()
    if (!newTask.title.trim()) return
    addTask(newTask)
    setNewTask(defaultNewTask)
  }

  function handleDragEnd(event) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = tasks.findIndex(t => t.id === active.id)
    const newIndex = tasks.findIndex(t => t.id === over.id)
    reorderTasks(arrayMove(tasks, oldIndex, newIndex))
  }

  if (loading) return <div>Loading tasks…</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="grid gap-6 md:grid-cols-[320px_1fr]">
      <aside className="rounded border border-gray-200 dark:border-gray-800 p-4 h-max">
        <h2 className="font-semibold mb-3">Add Task</h2>
        <form onSubmit={handleAddTask} className="space-y-2">
          <input className="w-full rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1" placeholder="Title"
            value={newTask.title} onChange={e => setNewTask(t => ({ ...t, title: e.target.value }))} />
          <textarea className="w-full rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1" placeholder="Description"
            value={newTask.description} onChange={e => setNewTask(t => ({ ...t, description: e.target.value }))} />
          <div className="flex gap-2">
            <select className="flex-1 rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1"
              value={newTask.category} onChange={e => setNewTask(t => ({ ...t, category: e.target.value }))}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="flex-1 rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1"
              value={newTask.priority} onChange={e => setNewTask(t => ({ ...t, priority: e.target.value }))}>
              {['High','Medium','Low'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <input type="date" className="w-full rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1"
            value={newTask.dueDate} onChange={e => setNewTask(t => ({ ...t, dueDate: e.target.value }))} />
          <button className="w-full rounded bg-blue-600 text-white px-3 py-1">Add</button>
        </form>
      </aside>

      <section className="space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <input className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1"
            placeholder="Search…" value={query} onChange={e => setQuery(e.target.value)} />
          <select className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-2 py-1" value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="all">All priorities</option>
            {['High','Medium','Low'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-2">
              {filtered.map(task => (
                <SortableItem key={task.id} id={task.id}>
                  <div className="rounded border border-gray-200 dark:border-gray-800 p-3 flex items-start gap-3">
                    <input type="checkbox" className="mt-1" checked={Boolean(task.completed)}
                      onChange={e => updateTask({ ...task, completed: e.target.checked })} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <input className="font-medium bg-transparent outline-none w-full"
                          value={task.title}
                          onChange={e => updateTask({ ...task, title: e.target.value })} />
                        <span className="text-xs rounded px-2 py-0.5 border border-gray-300 dark:border-gray-700">{task.priority}</span>
                      </div>
                      <textarea className="text-sm mt-1 w-full bg-transparent outline-none"
                        value={task.description}
                        onChange={e => updateTask({ ...task, description: e.target.value })} />
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 flex gap-2 items-center">
                        <select className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-1 py-0.5"
                          value={task.category} onChange={e => updateTask({ ...task, category: e.target.value })}>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="date" className="rounded border border-gray-300 dark:border-gray-700 bg-transparent px-1 py-0.5"
                          value={task.dueDate || ''} onChange={e => updateTask({ ...task, dueDate: e.target.value })} />
                      </div>
                    </div>
                    <button className="text-red-600" onClick={() => deleteTask(task.id)}>Delete</button>
                  </div>
                </SortableItem>
              ))}
              {filtered.length === 0 && (
                <li className="text-sm text-gray-600 dark:text-gray-400">No tasks match your filters.</li>
              )}
            </ul>
          </SortableContext>
        </DndContext>
      </section>
    </div>
  )
}

export default Tasks

