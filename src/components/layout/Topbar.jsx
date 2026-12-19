import { Bell, Menu, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { notificationService } from '../../features/notifications/services/notificationService.js'
import Avatar from '../ui/Avatar.jsx'
import { useAuthStore } from '../../store/authStore.js'

const pageTitles = {
  '/dashboard': ['Dashboard', 'Your workspace at a glance'],
  '/projects': ['Projects', 'Plan work and keep your team aligned'],
  '/tasks': ['Tasks', 'Move work forward, one task at a time'],
  '/bugs': ['Bugs', 'Track issues through resolution'],
  '/notifications': ['Notifications', 'Stay up to date with your workspace'],
  '/profile': ['Profile', 'Your account information'],
}

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const [search, setSearch] = useState('')
  const notifications = useQuery({ queryKey: ['notifications'], queryFn: notificationService.list, staleTime: 60_000 })
  const unread = (notifications.data || []).filter((item) => !item.read).length
  const basePath = pathname.startsWith('/projects/') ? '/projects' : pathname.startsWith('/tasks/') ? '/tasks' : pathname
  const [title, subtitle] = pageTitles[basePath] || ['Workspace', 'Plan, build, and collaborate']

  function handleSearch(event) {
    event.preventDefault()
    const value = search.trim()
    if (value) navigate(`/tasks?title=${encodeURIComponent(value)}`)
  }

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenuClick} aria-label="Open navigation menu" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 lg:hidden"><Menu size={20} /></button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
          <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <form onSubmit={handleSearch} role="search" className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-400 md:flex lg:w-72">
          <Search size={16} aria-hidden="true" />
          <label className="sr-only" htmlFor="workspace-search">Search tasks</label>
          <input id="workspace-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">↵</kbd>
        </form>
        <Link to="/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} title="Notifications" className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
          <Bell size={19} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
        </Link>
        <Link to="/profile" aria-label="Open profile" className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"><Avatar name={user?.name || user?.email} /></Link>
      </div>
    </header>
  )
}
