import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { CourseIcon, ICON_OPTIONS } from '../common/CourseIcon'
import ConfirmModal from '../common/ConfirmModal'

const EMPTY_MODULE = (num) => ({
  num: String(num).padStart(2, '0'),
  title: `Module ${String(num).padStart(2, '0')} Topic`,
  desc: '',
  topics: [],
})

function buildDefaultCourse() {
  return {
    id: '',
    title: '',
    badge: 'Career Track',
    category: 'tech',
    icon: 'BookOpen',
    duration: '16 Weeks',
    mode: 'Live Online',
    level: 'Beginner to Pro',
    price: '₹24,999',
    emi: '₹2,499/mo',
    rating: 4.8,
    eligibility: 'Graduates & Working Professionals',
    certification: 'Future Hire Certified Professional',
    img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    desc: '',
    overview: '',
    roles: [],
    formValue: '',
    tools: [],
    modules: Array.from({ length: 10 }, (_, idx) => EMPTY_MODULE(idx + 1)),
  }
}

function TagChipInput({ label, values, onChange, placeholder }) {
  const [draft, setDraft] = useState('')

  const addTag = () => {
    const clean = draft.trim()
    if (!clean) return
    if (!values.includes(clean)) {
      onChange([...values, clean])
    }
    setDraft('')
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addTag()
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          onClick={addTag}
          className="rounded-xl bg-indigo-500/15 border border-indigo-500/30 px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25"
        >
          Add
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {values.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== idx))}
              aria-label={`Remove ${tag}`}
              className="text-slate-400 hover:text-rose-400"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

const TABS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'pricing', label: 'Pricing & Outcomes' },
  { id: 'syllabus', label: '10-Module Syllabus' },
  { id: 'media', label: 'Tools & Media' },
]

export default function CourseEditorModal({
  isOpen,
  initialCourse,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialCourse)
  const [form, setForm] = useState(buildDefaultCourse())
  const [activeTab, setActiveTab] = useState('basic')
  const [error, setError] = useState('')
  const [imgPreviewErr, setImgPreviewErr] = useState(false)
  const [moduleToDelete, setModuleToDelete] = useState(null)
  const [topicDrafts, setTopicDrafts] = useState({})

  useEffect(() => {
    if (isOpen) {
      setForm(
        initialCourse
          ? JSON.parse(JSON.stringify(initialCourse))
          : buildDefaultCourse()
      )
      setActiveTab('basic')
      setError('')
      setImgPreviewErr(false)
      setTopicDrafts({})
    }
  }, [isOpen, initialCourse])

  useEffect(() => {
    if (!isOpen) return
    const onEsc = (e) => {
      if (e.key === 'Escape' && moduleToDelete === null) onClose?.()
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isOpen, onClose, moduleToDelete])

  const updateField = (key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val }
      if (key === 'title' && !isEditing && !prev.id) {
        // leave id editable; auto-fill formValue if empty
      }
      return next
    })
  }

  const autoSlugId = () => {
    if (!form.title) return
    const slug = form.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    setForm((prev) => ({
      ...prev,
      id: prev.id || slug,
      formValue: prev.formValue || prev.title,
    }))
  }

  const updateModule = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      modules: prev.modules.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    }))
  }

  const moveModule = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= form.modules.length) return
    setForm((prev) => {
      const next = [...prev.modules]
      const temp = next[idx]
      next[idx] = next[target]
      next[target] = temp
      return {
        ...prev,
        modules: next.map((m, i) => ({
          ...m,
          num: String(i + 1).padStart(2, '0'),
        })),
      }
    })
  }

  const addModule = () => {
    setForm((prev) => ({
      ...prev,
      modules: [...prev.modules, EMPTY_MODULE(prev.modules.length + 1)],
    }))
  }

  const confirmDeleteModule = () => {
    if (moduleToDelete === null) return
    setForm((prev) => ({
      ...prev,
      modules: prev.modules
        .filter((_, i) => i !== moduleToDelete)
        .map((m, i) => ({ ...m, num: String(i + 1).padStart(2, '0') })),
    }))
    setModuleToDelete(null)
  }

  const addModuleTopic = (idx) => {
    const val = (topicDrafts[idx] || '').trim()
    if (!val) return
    const currentTopics = form.modules[idx].topics || []
    if (!currentTopics.includes(val)) {
      updateModule(idx, { topics: [...currentTopics, val] })
    }
    setTopicDrafts((d) => ({ ...d, [idx]: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Course title is required.')
      setActiveTab('basic')
      return
    }
    const cleanId = (
      form.id ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
    ).trim()

    const payload = {
      ...form,
      id: cleanId,
      formValue: form.formValue.trim() || form.title.trim(),
      rating: Number(form.rating) || 4.8,
      modules: form.modules.map((m, i) => ({
        ...m,
        num: String(i + 1).padStart(2, '0'),
      })),
    }

    onSave(payload, isEditing ? initialCourse.id : null)
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={isEditing ? `Edit ${initialCourse.title}` : 'Create New Course'}
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1322] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                    <CourseIcon name={form.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {isEditing ? `Edit: ${initialCourse.title}` : 'Create New Career Program'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      All changes persist to localStorage and export cleanly to courses-data.js
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close course editor"
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex overflow-x-auto border-b border-slate-200 dark:border-white/10 px-6 gap-1 bg-slate-50/70 dark:bg-white/[0.02]">
                {TABS.map((tab) => {
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative whitespace-nowrap px-4 py-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'text-indigo-600 dark:text-cyan-300'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                      {tab.id === 'syllabus' && (
                        <span className="ml-1.5 rounded-full bg-indigo-500/15 px-1.5 py-0.5 font-mono-num text-[10px]">
                          {form.modules.length}
                        </span>
                      )}
                      {active && (
                        <motion.div
                          layoutId="editor-tab-line"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {error && (
                <div className="mx-6 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-500">
                  {error}
                </div>
              )}

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                {activeTab === 'basic' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Course Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        onBlur={autoSlugId}
                        placeholder="e.g., Cyber Security & Ethical Hacking"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Course ID (Slug)
                      </label>
                      <input
                        type="text"
                        value={form.id}
                        onChange={(e) => updateField('id', e.target.value)}
                        placeholder="cyber-security"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 font-mono-num text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Badge Label
                      </label>
                      <input
                        type="text"
                        value={form.badge}
                        onChange={(e) => updateField('badge', e.target.value)}
                        placeholder="Flagship Program"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => updateField('category', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      >
                        <option value="tech">Tech (tech)</option>
                        <option value="data">Data & AI (data)</option>
                        <option value="business">Business (business)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Icon Symbol
                      </label>
                      <select
                        value={form.icon}
                        onChange={(e) => updateField('icon', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      >
                        {ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={form.duration}
                        onChange={(e) => updateField('duration', e.target.value)}
                        placeholder="24 Weeks"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Delivery Mode
                      </label>
                      <input
                        type="text"
                        value={form.mode}
                        onChange={(e) => updateField('mode', e.target.value)}
                        placeholder="Live Online + Labs"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Short Summary (`desc`)
                      </label>
                      <textarea
                        rows={2}
                        value={form.desc}
                        onChange={(e) => updateField('desc', e.target.value)}
                        placeholder="Concise 1-2 line card summary..."
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Detailed Program Overview (`overview`)
                      </label>
                      <textarea
                        rows={3}
                        value={form.overview}
                        onChange={(e) => updateField('overview', e.target.value)}
                        placeholder="Full curriculum narrative displayed inside the course preview drawer..."
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'pricing' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Price (INR)
                      </label>
                      <input
                        type="text"
                        value={form.price}
                        onChange={(e) => updateField('price', e.target.value)}
                        placeholder="₹32,999"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 font-mono-num text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        EMI Display
                      </label>
                      <input
                        type="text"
                        value={form.emi}
                        onChange={(e) => updateField('emi', e.target.value)}
                        placeholder="₹3,299/mo"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 font-mono-num text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Skill Level
                      </label>
                      <select
                        value={form.level}
                        onChange={(e) => updateField('level', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      >
                        <option value="Beginner Friendly">Beginner Friendly</option>
                        <option value="Beginner to Pro">Beginner to Pro</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Alumni Rating (1.0 - 5.0)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={form.rating}
                        onChange={(e) => updateField('rating', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 font-mono-num text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Eligibility Criteria
                      </label>
                      <input
                        type="text"
                        value={form.eligibility}
                        onChange={(e) => updateField('eligibility', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Certification Title
                      </label>
                      <input
                        type="text"
                        value={form.certification}
                        onChange={(e) => updateField('certification', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Google Form Prefill Value (`formValue`)
                      </label>
                      <input
                        type="text"
                        value={form.formValue}
                        onChange={(e) => updateField('formValue', e.target.value)}
                        placeholder="Matches Google Form course dropdown option"
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <TagChipInput
                        label="Target Career Roles (`roles`)"
                        values={form.roles}
                        onChange={(roles) => updateField('roles', roles)}
                        placeholder="Add role (e.g., SOC Analyst L1) and press Enter"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'syllabus' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <Layers className="h-4 w-4 text-indigo-500" />
                        <span>
                          Manage modules (<strong className="font-mono-num">{form.modules.length}</strong> total). Reorder, edit topics, or add modules.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={addModule}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Module
                      </button>
                    </div>

                    <div className="space-y-3">
                      {form.modules.map((mod, idx) => (
                        <div
                          key={`${mod.num}-${idx}`}
                          className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 font-mono-num text-xs font-bold text-indigo-500 dark:text-cyan-300">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <input
                                type="text"
                                value={mod.title}
                                onChange={(e) => updateModule(idx, { title: e.target.value })}
                                placeholder="Module title"
                                className="flex-1 rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                              />
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveModule(idx, -1)}
                                disabled={idx === 0}
                                aria-label="Move module up"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveModule(idx, 1)}
                                disabled={idx === form.modules.length - 1}
                                aria-label="Move module down"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setModuleToDelete(idx)}
                                aria-label="Delete module"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <textarea
                            rows={2}
                            value={mod.desc}
                            onChange={(e) => updateModule(idx, { desc: e.target.value })}
                            placeholder="Module learning outcomes..."
                            className="w-full rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/80 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                          />

                          {/* Module Topics Tags */}
                          <div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={topicDrafts[idx] || ''}
                                onChange={(e) =>
                                  setTopicDrafts((d) => ({ ...d, [idx]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    addModuleTopic(idx)
                                  }
                                }}
                                placeholder="Add topic tag and press Enter..."
                                className="flex-1 rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                              />
                              <button
                                type="button"
                                onClick={() => addModuleTopic(idx)}
                                className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-500 dark:text-cyan-300"
                              >
                                + Topic
                              </button>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {(mod.topics || []).map((tp, tIdx) => (
                                <span
                                  key={`${tp}-${tIdx}`}
                                  className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[11px] text-indigo-700 dark:text-indigo-200"
                                >
                                  {tp}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateModule(idx, {
                                        topics: mod.topics.filter((_, ti) => ti !== tIdx),
                                      })
                                    }
                                    className="hover:text-rose-400"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'media' && (
                  <div className="space-y-5">
                    <TagChipInput
                      label="Tools & Technologies (`tools`)"
                      values={form.tools}
                      onChange={(tools) => updateField('tools', tools)}
                      placeholder="e.g., Kali Linux, Splunk, TensorFlow..."
                    />

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Cover Image URL (`img`)
                      </label>
                      <input
                        type="url"
                        value={form.img}
                        onChange={(e) => {
                          setImgPreviewErr(false)
                          updateField('img', e.target.value)
                        }}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-100 dark:bg-slate-900/60">
                      <div className="px-4 py-2 border-b border-slate-200 dark:border-white/10 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <ImageIcon className="h-3.5 w-3.5 text-indigo-500" />
                        Live Cover Preview
                      </div>
                      {form.img && !imgPreviewErr ? (
                        <img
                          src={form.img}
                          alt="Course cover preview"
                          onError={() => setImgPreviewErr(true)}
                          className="h-48 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-48 items-center justify-center text-xs text-slate-400">
                          Provide a valid image URL to preview the course cover.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </form>

              {/* Modal Footer */}
              <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 px-6 py-4 bg-slate-50/90 dark:bg-[#090D16]/90">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={handleSubmit}
                  className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  {isEditing ? 'Save Course Changes' : 'Create Course'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={moduleToDelete !== null}
        title="Delete Syllabus Module?"
        description={`Remove Module ${String((moduleToDelete ?? 0) + 1).padStart(2, '0')} from "${form.title || 'this course'}"? Remaining modules will be renumbered automatically.`}
        confirmLabel="Delete Module"
        onConfirm={confirmDeleteModule}
        onCancel={() => setModuleToDelete(null)}
      />
    </>
  )
}
