import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  CheckCheck,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useCourses } from '../../context/CourseContext'

const ROUTE_META = {
  '/admin/dashboard': { title: 'Executive Overview', crumb: 'Dashboard' },
  '/admin/courses': { title: 'Courses Catalog', crumb: 'Courses' },
  '/admin/curriculum': { title: 'Curriculum Builder', crumb: '10-Module Editor' },
  '/admin/enrollments': { title: 'Enrollments & Leads', crumb: 'Pipeline' },
  '/admin/analytics': { title: 'Platform Analytics', crumb: 'Insights' },
  '/admin/director': { title: 'Director Profile', crumb: 'Director' },
  '/admin/settings': { title: 'Settings & Repository Sync', crumb: 'Settings' },
}

export default function Topbar({ onOpenMobileMenu, onOpenSearch, onQuickAddCourse }) {
  const { isDark, toggleTheme } = useTheme()
  const { notifications, markAllNotificationsRead } = useCourses()
  const location = useLocation()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const meta = ROUTE_META[location.pathname] || {
    title: 'Admin Console',
    crumb: 'Workspace',
  }

  const unreadCount = notifications.filter((n) => n.unread).length

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 dark:border-white/[0.07] bg-white/80 dark:bg-[#090D16]/80 px-4 sm:px-6 backdrop-blur-xl">
      {/* Left: Mobile menu + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-xl border border-slate-200 dark:border-white/10 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>Future Hire Admin</span>
            <ChevronRight className="h-3 w-3" />
            <motion.span
              key={meta.crumb}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="text-indigo-500 dark:text-cyan-400"
            >
              {meta.crumb}
            </motion.span>
          </div>
          <motion.h1
            key={meta.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="truncate text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            {meta.title}
          </motion.h1>
        </div>
      </div>

      {/* Right: Command Search, Notifications, Theme, Quick Add */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open Global Command Search (Ctrl+K)"
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:border-indigo-500/40 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <Search className="h-3.5 w-3.5 text-indigo-500" />
          <span className="hidden md:inline">Search courses, tools, modules...</span>
          <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono-num">
            Ctrl K
          </kbd>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:border-indigo-500/40 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px] font-mono-num font-bold text-white shadow">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="glass-card absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-white/10 p-3 shadow-2xl"
              >
                <div className="flex items-center justify-between px-2 pb-2.5 border-b border-slate-200 dark:border-white/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-500 dark:text-cyan-400 hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                </div>
                <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false)
                        if (n.route) navigate(n.route)
                      }}
                      className={`w-full rounded-xl p-2.5 text-left transition-colors ${
                        n.unread
                          ? 'bg-indigo-500/10 border border-indigo-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {n.title}
                        </p>
                        <span className="shrink-0 text-[10px] font-mono-num text-slate-400">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {n.detail}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] text-slate-600 dark:text-amber-300 hover:border-indigo-500/40 transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
        </button>

        {/* Quick + Add Course */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={onQuickAddCourse}
          className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-3 sm:px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition-all"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Add Course</span>
        </motion.button>
      </div>
    </header>
  )
}
