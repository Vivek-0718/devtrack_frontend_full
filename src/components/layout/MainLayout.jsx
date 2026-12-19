import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function MainLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const location = useLocation()
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {isMobileNavOpen && <button type="button" aria-label="Close navigation menu" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setIsMobileNavOpen(false)} />}
      <Sidebar isMobileOpen={isMobileNavOpen} onNavigate={() => setIsMobileNavOpen(false)} onClose={() => setIsMobileNavOpen(false)} />
      <div className="min-h-screen lg:pl-[260px]">
        <Topbar onMenuClick={() => setIsMobileNavOpen(true)} />
        <main key={location.pathname} className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><Outlet /></main>
      </div>
    </div>
  )
}
