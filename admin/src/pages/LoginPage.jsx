import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCourses } from '../context/CourseContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { CATEGORY_META, CourseIcon } from '../components/common/CourseIcon'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const { courses, stats } = useCourses()
  const { isDark, toggleTheme } = useTheme()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [forgotOpen, setForgotOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [activeCardIdx, setActiveCardIdx] = useState(0)

  const redirectTo = location.state?.from || '/admin/dashboard'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [isAuthenticated, navigate, redirectTo])

  const flagshipCourses = useMemo(() => {
    const preferredIds = ['cyber-security', 'data-science', 'web-dev']
    const matched = preferredIds
      .map((id) => courses.find((c) => c.id === id))
      .filter(Boolean)
    return matched.length ? matched : courses.slice(0, 3)
  }, [courses])

  useEffect(() => {
    if (flagshipCourses.length <= 1) return
    const timer = setInterval(() => {
      setActiveCardIdx((i) => (i + 1) % flagshipCourses.length)
    }, 3600)
    return () => clearInterval(timer)
  }, [flagshipCourses.length])

  useEffect(() => {
    if (!forgotOpen) return
    const onEsc = (e) => {
      if (e.key === 'Escape') setForgotOpen(false)
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [forgotOpen])

  const validate = () => {
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Admin email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    if (!validate()) {
      setShakeKey((k) => k + 1)
      return
    }
    setSubmitting(true)
    try {
      await login({ email, password, rememberMe })
      addToast({
        title: 'Welcome back, Admin',
        description: 'Synchronized with Future Hire Solution course repository.',
        type: 'success',
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.')
      setShakeKey((k) => k + 1)
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemoCredentials = () => {
    setEmail('admin@futurehiresolution.com')
    setPassword('Admin@123')
    setFieldErrors({})
    setAuthError('')
    addToast({
      title: 'Demo credentials filled',
      description: 'Click Sign In to enter the Executive Admin Suite.',
      type: 'info',
      duration: 2400,
    })
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!resetEmail.trim()) return
    setResetSent(true)
    addToast({
      title: 'Recovery instructions queued',
      description: `If ${resetEmail} is an authorized admin, reset instructions were sent.`,
      type: 'success',
    })
  }

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-white overflow-hidden">
      {/* Top-right Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        className="fixed right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-xl glass-card border border-slate-200 dark:border-white/10 text-slate-600 dark:text-amber-300 shadow-lg hover:border-indigo-500/40 transition-colors"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
      </button>

      {/* Left Brand Showcase Panel */}
      <section className="relative flex flex-col justify-between lg:w-[54%] p-6 sm:p-10 lg:p-14 overflow-hidden bg-slate-950 text-white">
        {/* Animated Mesh Gradient & Geometric Grid/Orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(99, 102, 241, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 182, 212, 0.16) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <motion.div
            animate={{ x: [0, 35, -15, 0], y: [0, -25, 20, 0], scale: [1, 1.08, 0.96, 1] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/35 blur-[110px]"
          />
          <motion.div
            animate={{ x: [0, -30, 20, 0], y: [0, 30, -20, 0], scale: [1, 0.95, 1.1, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-24 bottom-10 h-[26rem] w-[26rem] rounded-full bg-cyan-500/25 blur-[120px]"
          />
          <motion.div
            animate={{ opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/3 top-1/2 h-64 w-64 rounded-full bg-emerald-500/15 blur-[100px]"
          />
        </div>

        {/* Brand Header */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-cyan-500 shadow-xl shadow-indigo-500/30">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Future Hire Solution
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Career & EdTech Command
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-8 lg:mt-14 max-w-xl"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.12]">
              Orchestrate job-ready{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                career tracks
              </span>{' '}
              & enrollment pipelines.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              Manage live 10-module syllabi, alumni ratings, INR tuition & EMI tiers, and export synchronized{' '}
              <code className="font-mono-num text-cyan-300 bg-white/10 px-1.5 py-0.5 rounded">
                courses-data.js
              </code>{' '}
              updates directly to your public portal.
            </p>

            {/* Live Platform Summary Chips from courses-data.js */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                <span className="font-mono-num">{stats.totalCourses}</span> Career Tracks
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
                <Layers className="h-3.5 w-3.5 text-cyan-300" />
                <span className="font-mono-num">{stats.totalModules}+</span> Practical Modules
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                Tech • Data • Business
              </span>
            </div>
          </motion.div>
        </div>

        {/* Glass-Stacked Rotating Flagship Course Preview Cards */}
        <div className="relative z-10 mt-10 lg:mt-12">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span className="uppercase tracking-widest font-semibold text-slate-300">
              Flagship Programs Live Preview
            </span>
            <div className="flex items-center gap-1.5">
              {flagshipCourses.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCardIdx(idx)}
                  aria-label={`Preview ${c.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeCardIdx ? 'w-6 bg-cyan-400' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="relative h-48 sm:h-44">
            <AnimatePresence mode="wait">
              {flagshipCourses[activeCardIdx] && (
                <motion.div
                  key={flagshipCourses[activeCardIdx].id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -14, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-xl shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/30 border border-white/15 text-cyan-300">
                        <CourseIcon name={flagshipCourses[activeCardIdx].icon} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-indigo-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                            {flagshipCourses[activeCardIdx].badge}
                          </span>
                          <span className="text-[11px] font-mono-num text-slate-400">
                            {CATEGORY_META[flagshipCourses[activeCardIdx].category]?.shortLabel}
                          </span>
                        </div>
                        <h3 className="mt-1 truncate text-base font-bold text-white">
                          {flagshipCourses[activeCardIdx].title}
                        </h3>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-base font-bold font-mono-num text-cyan-300">
                        {flagshipCourses[activeCardIdx].price}
                      </p>
                      <p className="text-[11px] font-mono-num text-slate-400">
                        EMI {flagshipCourses[activeCardIdx].emi}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-slate-300 leading-relaxed">
                    {flagshipCourses[activeCardIdx].desc}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {flagshipCourses[activeCardIdx].tools.slice(0, 4).map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono-num text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {flagshipCourses[activeCardIdx].rating} •{' '}
                      {flagshipCourses[activeCardIdx].modules.length} Modules
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Right Authentication Card */}
      <section className="relative flex flex-1 items-center justify-center p-6 sm:p-10 lg:p-14">
        <motion.div
          key={shakeKey}
          initial={shakeKey > 0 ? { x: 0 } : { opacity: 0, y: 18 }}
          animate={
            shakeKey > 0
              ? { x: [0, -10, 10, -8, 8, -4, 4, 0], opacity: 1, y: 0 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: shakeKey > 0 ? 0.42 : 0.45 }}
          className="glass-card w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 p-7 sm:p-9 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                <Lock className="h-3 w-3" /> Executive Portal
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Admin Sign In
              </h1>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Authenticate to manage courses, curriculum & enrollments.
              </p>
            </div>
          </div>

          {/* Demo Quick-Fill Pill */}
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="mt-5 flex w-full items-center justify-between rounded-xl border border-dashed border-indigo-500/40 bg-indigo-500/[0.07] px-3.5 py-2.5 text-left text-xs transition-all hover:bg-indigo-500/15 hover:border-indigo-500/60"
          >
            <span className="flex items-center gap-2 font-medium text-indigo-700 dark:text-indigo-200">
              <KeyRound className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
              Fill Demo Admin Credentials
            </span>
            <span className="font-mono-num text-[11px] text-indigo-500 dark:text-cyan-300 font-semibold">
              One-Click →
            </span>
          </button>

          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300"
            >
              {authError}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Floating-Label Email Input */}
            <div>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setFieldErrors((f) => ({ ...f, email: '' }))
                  }}
                  placeholder=" "
                  autoComplete="email"
                  className={`peer w-full rounded-xl border bg-white/70 dark:bg-slate-900/70 pl-10 pr-4 pt-5 pb-2 text-sm text-slate-900 dark:text-white outline-none transition-all focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-rose-500/60 focus:ring-rose-500/25'
                      : 'border-slate-300 dark:border-white/10 focus:border-indigo-500 focus:ring-indigo-500/25'
                  }`}
                />
                <label
                  htmlFor="admin-email"
                  className="pointer-events-none absolute left-10 top-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-indigo-500 dark:peer-focus:text-cyan-400"
                >
                  Admin Email Address
                </label>
              </div>
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.email}</p>
              )}
            </div>

            {/* Floating-Label Password Input */}
            <div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setFieldErrors((f) => ({ ...f, password: '' }))
                  }}
                  placeholder=" "
                  autoComplete="current-password"
                  className={`peer w-full rounded-xl border bg-white/70 dark:bg-slate-900/70 pl-10 pr-11 pt-5 pb-2 text-sm text-slate-900 dark:text-white outline-none transition-all focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-rose-500/60 focus:ring-rose-500/25'
                      : 'border-slate-300 dark:border-white/10 focus:border-indigo-500 focus:ring-indigo-500/25'
                  }`}
                />
                <label
                  htmlFor="admin-password"
                  className="pointer-events-none absolute left-10 top-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-indigo-500 dark:peer-focus:text-cyan-400"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.password}</p>
              )}
            </div>

            {/* Remember me + Forgot password */}
            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 dark:border-white/20 text-indigo-600 focus:ring-indigo-500"
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={() => {
                  setResetEmail(email)
                  setResetSent(false)
                  setForgotOpen(true)
                }}
                className="font-semibold text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={submitting}
              type="submit"
              className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-500/25 hover:brightness-110 disabled:opacity-70 transition-all"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Session...
                </>
              ) : (
                <>
                  Sign In to Console
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-[11px] text-slate-500 dark:text-slate-400">
            Protected environment • Future Hire Solution EdTech Suite
          </p>
        </motion.div>
      </section>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotOpen(false)}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Reset Admin Password"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="glass-card relative z-10 w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Reset Admin Password
                </h3>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {resetSent ? (
                <div className="mt-5 space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Recovery link prepared for{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {resetEmail}
                    </span>
                    . For demo access, use{' '}
                    <code className="font-mono-num text-indigo-400">Admin@123</code>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Enter your registered Future Hire administrator email to receive a password reset link.
                  </p>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="admin@futurehiresolution.com"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/80 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                  <div className="flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setForgotOpen(false)}
                      className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Send Reset Link
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
