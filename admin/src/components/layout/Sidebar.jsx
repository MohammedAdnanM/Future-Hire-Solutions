import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCourses } from '../../context/CourseContext'
import { useToast } from '../../context/ToastContext'
import defaultAvatar from '../../assets/director-avatar.svg'

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const { user, logout } = useAuth()
  const { stats } = useCourses()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    {
      label: 'Overview',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Courses',
      to: '/admin/courses',
      icon: BookOpen,
      badge: stats.totalCourses,
    },
    {
      label: 'Curriculum Builder',
      to: '/admin/curriculum',
      icon: Layers,
      badge: stats.totalModules,
    },
    {
      label: 'Enrollments & Leads',
      to: '/admin/enrollments',
      icon: Users,
      badge: stats.activePipeline,
    },
    {
      label: 'Analytics',
      to: '/admin/analytics',
      icon: BarChart3,
    },
    {
      label: 'Settings',
      to: '/admin/settings',
      icon: Settings,
    },
  ]

  const handleLogout = () => {
    logout()
    addToast({
      title: 'Signed out cleanly',
      description: 'Your admin session has been closed.',
      type: 'info',
    })
    navigate('/login')
  }

  const renderSidebarBody = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-white/90 dark:bg-[#0B1120]/95 backdrop-blur-xl border-r border-slate-200 dark:border-white/[0.08]">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-white/[0.07]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <GraduationCap className="h-5 w-5" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Future Hire
                </p>
                <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-indigo-500 dark:text-cyan-400">
                  Admin Suite
                </p>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-white hover:border-indigo-500/30 transition-colors"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1 px-2.5" aria-label="Admin Navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.to
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileOpen(false)}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill'}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/15 via-indigo-500/10 to-cyan-500/10 border border-indigo-500/25 dark:border-indigo-400/25"
                  />
                )}

                <Icon
                  className={`relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isActive
                      ? 'text-indigo-500 dark:text-cyan-400'
                      : 'text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300'
                  }`}
                />

                {(!collapsed || isMobile) && (
                  <>
                    <span className="relative z-10 flex-1 truncate">{item.label}</span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-mono-num font-semibold ${
                          isActive
                            ? 'bg-indigo-500 text-white'
                            : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom Profile Card */}
      <div className="p-3 border-t border-slate-200 dark:border-white/[0.07]">
        <div
          className={`flex items-center gap-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-2.5 transition-all duration-300 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/10 ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false)
              navigate('/admin/director')
            }}
            title="View director profile"
            aria-label="View director profile"
            className={`group flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
              collapsed && !isMobile ? 'justify-center' : ''
            }`}
          >
            <span className="relative shrink-0">
              <img
                src={user?.avatarUrl || defaultAvatar}
                alt={`${user?.name || 'Admin'} profile`}
                className="h-9 w-9 rounded-lg object-cover shadow ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-slate-100 bg-emerald-500 dark:border-slate-900" />
              </span>
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {user?.name || 'Admin'}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {user?.role || 'Administrator'}
                </p>
              </div>
            )}
            {(!collapsed || isMobile) && (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
            )}
          </button>
          {(!collapsed || isMobile) && (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
        {collapsed && !isMobile && (
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="mt-2 flex w-full items-center justify-center rounded-xl p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarBody(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-10 w-72 shadow-2xl"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
