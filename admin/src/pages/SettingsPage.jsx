import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Link2,
  RotateCcw,
  Shield,
  Upload,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import ConfirmModal from '../components/common/ConfirmModal'

export default function SettingsPage() {
  const {
    user,
    securityPrefs,
    setSecurityPrefs,
    updateProfile,
    changePassword,
  } = useAuth()
  const {
    courses,
    stats,
    googleEnrollFormUrl,
    setGoogleEnrollFormUrl,
    downloadCoursesDataJs,
    importCoursesDataJs,
    resetToOriginalCourses,
  } = useCourses()
  const { addToast } = useToast()

  const [formUrlDraft, setFormUrlDraft] = useState(googleEnrollFormUrl)
  const [urlError, setUrlError] = useState('')
  const [copiedJson, setCopiedJson] = useState(false)
  const [resetConfirm, setResetConfirm] = useState(false)
  const fileInputRef = useRef(null)

  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Vikram Sethi',
    role: user?.role || 'Director of Academics',
  })

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const handleSaveFormUrl = (e) => {
    e.preventDefault()
    try {
      const parsed = new URL(formUrlDraft.trim())
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('URL must begin with http:// or https://')
      }
      setUrlError('')
      setGoogleEnrollFormUrl(formUrlDraft.trim())
      addToast({
        title: 'Enrollment URL updated',
        description: 'window.GOOGLE_ENROLL_FORM_URL synchronized.',
        type: 'success',
      })
    } catch {
      setUrlError('Please enter a valid https:// Google Form URL.')
    }
  }

  const handleTestFormLink = () => {
    const sampleCourse = courses[0]?.formValue || 'Cyber Security & Ethical Hacking'
    if (typeof window.openEnrollmentForm === 'function') {
      window.openEnrollmentForm(sampleCourse)
    } else {
      window.open(
        `${formUrlDraft}${encodeURIComponent(sampleCourse)}`,
        '_blank',
        'noopener,noreferrer'
      )
    }
  }

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(courses, null, 2))
      setCopiedJson(true)
      addToast({
        title: 'Copied COURSES_DATA JSON',
        description: `${courses.length} courses copied to clipboard.`,
        type: 'success',
      })
      setTimeout(() => setCopiedJson(false), 2000)
    } catch {
      addToast({
        title: 'Clipboard blocked',
        description: 'Use Download courses-data.js instead.',
        type: 'error',
      })
    }
  }

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = importCoursesDataJs(text)
      if (parsed.formUrl) setFormUrlDraft(parsed.formUrl)
      addToast({
        title: 'Imported courses-data.js',
        description: `Loaded ${parsed.courses.length} courses cleanly.`,
        type: 'success',
      })
    } catch (err) {
      addToast({
        title: 'Import failed',
        description: err.message || 'Invalid courses-data.js format.',
        type: 'error',
      })
    } finally {
      e.target.value = ''
    }
  }

  const handleProfileSave = (e) => {
    e.preventDefault()
    updateProfile(profileForm)
    addToast({
      title: 'Profile updated',
      description: 'Administrator display details saved.',
      type: 'success',
    })
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      addToast({
        title: 'Passwords do not match',
        description: 'Confirm password must match the new password.',
        type: 'error',
      })
      return
    }
    try {
      changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      })
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      addToast({
        title: 'Password updated',
        description: 'Your admin password has been changed for this browser.',
        type: 'success',
      })
    } catch (err) {
      addToast({
        title: 'Could not update password',
        description: err.message,
        type: 'error',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Settings & Repository Sync
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Synchronize edits with <code className="font-mono-num text-indigo-500 dark:text-cyan-400">courses-data.js</code>, configure enrollment forms, and manage admin security.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Export / Import Sync Card */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500 dark:text-cyan-400">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Sync `courses-data.js` Repository
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Currently tracking{' '}
                <span className="font-mono-num font-bold text-slate-800 dark:text-white">
                  {stats.totalCourses}
                </span>{' '}
                courses &{' '}
                <span className="font-mono-num font-bold text-slate-800 dark:text-white">
                  {stats.totalModules}
                </span>{' '}
                modules
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                downloadCoursesDataJs()
                addToast({
                  title: 'Exported courses-data.js',
                  description: 'Drop this file into your public website folder to publish updates.',
                  type: 'success',
                })
              }}
              className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              <Download className="h-4 w-4" />
              Download Updated courses-data.js
            </motion.button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/40"
            >
              {copiedJson ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4 text-indigo-500" />
              )}
              Copy COURSES_DATA JSON
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".js"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/40"
            >
              <Upload className="h-4 w-4 text-cyan-500" />
              Import courses-data.js
            </button>

            <button
              type="button"
              onClick={() => setResetConfirm(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-300 hover:bg-amber-500/20"
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Original
            </button>
          </div>
        </div>

        {/* Google Enrollment Form URL Card */}
        <form onSubmit={handleSaveFormUrl} className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Enrollment Form Endpoint (`GOOGLE_ENROLL_FORM_URL`)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Used by <code className="font-mono-num">openEnrollmentForm(courseName)</code> on public course cards
              </p>
            </div>
          </div>

          <div>
            <input
              type="url"
              value={formUrlDraft}
              onChange={(e) => {
                setFormUrlDraft(e.target.value)
                setUrlError('')
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 font-mono-num text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
            {urlError && <p className="mt-1.5 text-xs text-rose-500">{urlError}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleTestFormLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/40"
            >
              <ExternalLink className="h-3.5 w-3.5 text-cyan-500" />
              Test Form Link
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Save Form URL
            </button>
          </div>
        </form>

        {/* Admin Profile Card */}
        <form onSubmit={handleProfileSave} className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Administrator Profile
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Signed in as {user?.email}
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
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Role Title
              </label>
              <input
                type="text"
                value={profileForm.role}
                onChange={(e) => setProfileForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-white/10">
            <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={securityPrefs.sessionTimeoutEnabled}
                onChange={(e) =>
                  setSecurityPrefs((s) => ({
                    ...s,
                    sessionTimeoutEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-indigo-500" />
                Auto-lock session after 30 min idle
              </span>
            </label>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Save Profile
            </button>
          </div>
        </form>

        {/* Change Password Form */}
        <form onSubmit={handlePasswordChange} className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Security & Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update local admin console credentials
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="password"
              required
              placeholder="Current Password"
              value={pwdForm.currentPassword}
              onChange={(e) =>
                setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="password"
                required
                placeholder="New Password (min 6 chars)"
                value={pwdForm.newPassword}
                onChange={(e) =>
                  setPwdForm((p) => ({ ...p, newPassword: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
              <input
                type="password"
                required
                placeholder="Confirm New Password"
                value={pwdForm.confirmPassword}
                onChange={(e) =>
                  setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={resetConfirm}
        title="Restore Original courses-data.js?"
        description="All local modifications to courses and modules will be replaced by the original repository file."
        confirmLabel="Restore Defaults"
        variant="warning"
        onConfirm={async () => {
          await resetToOriginalCourses()
          setResetConfirm(false)
          addToast({
            title: 'Repository restored',
            description: 'Original 10 courses and 100 modules reloaded.',
            type: 'info',
          })
        }}
        onCancel={() => setResetConfirm(false)}
      />
    </div>
  )
}
