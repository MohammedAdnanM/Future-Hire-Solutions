import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Camera,
  Clock,
  Layers,
  LogOut,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  Star,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import { formatINR } from '../data/coursesData'
import AnimatedCounter from '../components/common/AnimatedCounter'
import defaultAvatar from '../assets/director-avatar.svg'

function formatTimestamp(value) {
  if (!value) return 'Not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not available'
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function DirectorPage() {
  const { user, updateProfile, logout } = useAuth()
  const { stats } = useCourses()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  const [form, setForm] = useState({
    name: user?.name || '',
    role: user?.role || '',
  })
  const avatarInputRef = useRef(null)
  const [avatarFailed, setAvatarFailed] = useState(false)

  const initials = user?.avatarInitials || 'FH'
  const lastSignIn = formatTimestamp(user?.loginAt)
  const avatarSrc = user?.avatarUrl || defaultAvatar
  const MAX_AVATAR_BYTES = 2 * 1024 * 1024

  const kpis = [
    {
      title: 'Active Programs',
      value: stats.totalCourses,
      icon: BookOpen,
      accent: 'from-indigo-500 to-violet-500',
      sub: `${stats.byCategory.tech.length} Tech • ${stats.byCategory.data.length} Data • ${stats.byCategory.business.length} Business`,
      route: '/admin/courses',
    },
    {
      title: 'Syllabus Modules',
      value: stats.totalModules,
      icon: Layers,
      accent: 'from-cyan-500 to-sky-500',
      sub: `${(stats.totalModules / Math.max(stats.totalCourses, 1)).toFixed(0)} modules per track`,
      route: '/admin/curriculum',
    },
    {
      title: 'Active Pipeline',
      value: stats.activePipeline,
      icon: Users,
      accent: 'from-emerald-500 to-teal-500',
      sub: `${stats.enrolledLeads} enrolled students`,
      route: '/admin/enrollments',
    },
    {
      title: 'Conversion Rate',
      value: stats.conversionRate,
      suffix: '%',
      icon: TrendingUp,
      accent: 'from-amber-500 to-orange-500',
      sub: `${stats.totalLeads} total leads tracked`,
      route: '/admin/analytics',
    },
  ]

  const quickActions = [
    { label: 'Courses Catalog', description: 'Review and edit programs', to: '/admin/courses', icon: BookOpen },
    { label: 'Curriculum Builder', description: 'Manage 10-module syllabi', to: '/admin/curriculum', icon: Layers },
    { label: 'Enrollments & Leads', description: 'Follow the counseling pipeline', to: '/admin/enrollments', icon: Users },
    { label: 'Platform Analytics', description: 'Cohort and revenue insights', to: '/admin/analytics', icon: TrendingUp },
  ]

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      addToast({
        title: 'Display name is required',
        description: 'Enter a name before saving the profile.',
        type: 'warning',
      })
      return
    }
    updateProfile({ name: form.name.trim(), role: form.role.trim() || 'Director' })
    addToast({
      title: 'Director profile updated',
      description: 'Your display details are now visible across the admin suite.',
      type: 'success',
    })
  }

  const handleSignOut = () => {
    logout()
    addToast({
      title: 'Signed out cleanly',
      description: 'Your admin session has been closed.',
      type: 'info',
    })
    navigate('/login')
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      addToast({
        title: 'Unsupported file',
        description: 'Choose a JPG, PNG, or WebP image.',
        type: 'error',
      })
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      addToast({
        title: 'Image is too large',
        description: 'Please use a photo under 2 MB.',
        type: 'warning',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setAvatarFailed(false)
      updateProfile({
        name: form.name.trim() || user?.name,
        role: form.role.trim() || user?.role,
        avatarUrl: String(reader.result),
      })
      addToast({
        title: 'Profile photo updated',
        description: 'Your new photo is saved to this profile.',
        type: 'success',
      })
    }
    reader.onerror = () => {
      addToast({
        title: 'Could not read image',
        description: 'Please try a different file.',
        type: 'error',
      })
    }
    reader.readAsDataURL(file)
  }

  const handleResetAvatar = () => {
    setAvatarFailed(false)
    updateProfile({
      name: form.name.trim() || user?.name,
      role: form.role.trim() || user?.role,
      avatarUrl: '',
    })
    addToast({
      title: 'Default photo restored',
      description: 'The illustrated avatar is now in use.',
      type: 'info',
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-start justify-between gap-4"
      >
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Director Profile
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Leadership overview, contact details, and account controls.
          </p>
        </div>

        <motion.button
          whileHover={reduceMotion ? undefined : { y: -1.5 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </motion.button>
      </motion.div>

      {/* Identity Card */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.04 }}
        className="glass-card relative overflow-hidden rounded-2xl p-6"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-500/25 via-cyan-500/10 to-transparent blur-2xl animate-float" />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl animate-float"
          style={{ animationDelay: '-2.5s' }}
        />

        <div className="relative flex flex-wrap items-center gap-5">
          <div className="relative shrink-0 rounded-2xl animate-float avatar-pulse-ring">
            {!avatarFailed ? (
              <img
                src={avatarSrc}
                alt={`${user?.name || 'Director'} profile`}
                onError={() => setAvatarFailed(true)}
                className="h-20 w-20 rounded-2xl object-cover shadow-xl shadow-indigo-500/25 ring-2 ring-white/40 dark:ring-white/15"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-cyan-500 text-2xl font-extrabold text-white shadow-xl shadow-indigo-500/25">
                {initials}
              </div>
            )}
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              title="Change profile photo"
              aria-label="Change profile photo"
              className="absolute -bottom-1.5 -right-1.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-lg transition-transform hover:scale-110 dark:border-slate-900"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {user?.name || 'Director'}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Director Access
              </span>
            </div>

            <p className="mt-1 text-sm font-medium text-indigo-500 dark:text-cyan-400">
              {user?.role || 'Director of Academics'}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {user?.email || 'admin@futurehiresolution.com'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Last sign-in: {lastSignIn}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <motion.button
              key={kpi.title}
              type="button"
              onClick={() => navigate(kpi.route)}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={reduceMotion ? undefined : { y: -6, transition: { duration: 0.22, delay: 0 } }}
              whileTap={reduceMotion ? undefined : { scale: 0.99 }}
              transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="group glass-card glow-card relative overflow-hidden rounded-2xl p-5 text-left flex flex-col justify-between"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {kpi.title}
                  </p>
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedCounter
                      value={kpi.value}
                      suffix={kpi.suffix || ''}
                    />
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.accent} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
                <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {kpi.sub}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </motion.button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Editable Profile */}
        <motion.form
          onSubmit={handleSaveProfile}
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card rounded-2xl p-5 space-y-4 lg:col-span-2"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500 dark:text-cyan-400">
              <Save className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Profile Details
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                These details appear on the sidebar and dashboard.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Vikram Sethi"
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Role Title
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                placeholder="e.g. Director of Academics"
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] px-3 py-2 text-xs text-slate-500 dark:text-slate-400 outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Email is tied to your admin sign-in and cannot be changed here.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Profile Picture
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload photo
              </button>
              <button
                type="button"
                onClick={handleResetAvatar}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                Use default
              </button>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                JPG, PNG or WebP, up to 2 MB.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-white/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Changes are saved to this browser session.
            </span>
            <motion.button
              whileHover={reduceMotion ? undefined : { scale: 1.03 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              type="submit"
              className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 transition-all"
            >
              <Save className="h-3.5 w-3.5" />
              Save Profile
            </motion.button>
          </div>
        </motion.form>

        {/* Right column */}
        <div className="space-y-5">
          {/* Workspace Snapshot */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                <Star className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Leadership Snapshot
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Current catalog health
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-slate-100/70 dark:bg-white/[0.03] px-3 py-2.5 transition-all duration-200 hover:translate-x-0.5 hover:bg-indigo-500/[0.07] dark:hover:bg-indigo-400/[0.08]">
                <span className="text-xs text-slate-600 dark:text-slate-300">Average rating</span>
                <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-slate-900 dark:text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {stats.avgRating}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-100/70 dark:bg-white/[0.03] px-3 py-2.5 transition-all duration-200 hover:translate-x-0.5 hover:bg-indigo-500/[0.07] dark:hover:bg-indigo-400/[0.08]">
                <span className="text-xs text-slate-600 dark:text-slate-300">Average tuition</span>
                <span className="font-mono-num text-xs font-bold text-slate-900 dark:text-white">
                  {formatINR(stats.avgPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-100/70 dark:bg-white/[0.03] px-3 py-2.5 transition-all duration-200 hover:translate-x-0.5 hover:bg-indigo-500/[0.07] dark:hover:bg-indigo-400/[0.08]">
                <span className="text-xs text-slate-600 dark:text-slate-300">Enrolled students</span>
                <span className="font-mono-num text-xs font-bold text-emerald-600 dark:text-emerald-300">
                  {stats.enrolledLeads}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/admin/settings')}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-white transition-colors"
            >
              <Settings className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
              Open Settings
            </button>
          </motion.div>

          {/* Account Details */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Account & Session
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Active admin session
                </p>
              </div>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Role</dt>
                <dd className="truncate font-semibold text-slate-900 dark:text-white">
                  {user?.role || 'Director'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Last sign-in</dt>
                <dd className="truncate font-mono-num text-slate-900 dark:text-white">
                  {lastSignIn}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Session</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => {
          const Icon = action.icon
          return (
            <motion.button
              key={action.to}
              type="button"
              onClick={() => navigate(action.to)}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={reduceMotion ? undefined : { y: -5, transition: { duration: 0.22, delay: 0 } }}
              whileTap={reduceMotion ? undefined : { scale: 0.99 }}
              transition={{ duration: 0.35, delay: 0.12 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group glass-card rounded-2xl p-4 text-left hover:border-indigo-500/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-cyan-400 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <p className="mt-3 text-xs font-bold text-slate-900 dark:text-white">
                {action.label}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {action.description}
              </p>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
