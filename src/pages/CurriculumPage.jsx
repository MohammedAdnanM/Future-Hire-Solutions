import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  Layers,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import { CourseIcon } from '../components/common/CourseIcon'
import ConfirmModal from '../components/common/ConfirmModal'

export default function CurriculumPage() {
  const { courses, updateCourse, downloadCoursesDataJs } = useCourses()
  const { addToast } = useToast()

  const [selectedId, setSelectedId] = useState(courses[0]?.id || '')
  const activeCourse = courses.find((c) => c.id === selectedId) || courses[0]

  const [modules, setModules] = useState(() =>
    JSON.parse(JSON.stringify(activeCourse?.modules || []))
  )
  const [topicInputs, setTopicInputs] = useState({})
  const [deleteIdx, setDeleteIdx] = useState(null)
  const [dirty, setDirty] = useState(false)

  const handleSelectCourse = (course) => {
    setSelectedId(course.id)
    setModules(JSON.parse(JSON.stringify(course.modules || [])))
    setDirty(false)
    setTopicInputs({})
  }

  if (!activeCourse) return null

  const updateMod = (idx, patch) => {
    setDirty(true)
    setModules((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)))
  }

  const moveMod = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= modules.length) return
    setDirty(true)
    setModules((prev) => {
      const next = [...prev]
      const tmp = next[idx]
      next[idx] = next[target]
      next[target] = tmp
      return next.map((m, i) => ({ ...m, num: String(i + 1).padStart(2, '0') }))
    })
  }

  const addMod = () => {
    setDirty(true)
    setModules((prev) => [
      ...prev,
      {
        num: String(prev.length + 1).padStart(2, '0'),
        title: `New Module ${String(prev.length + 1).padStart(2, '0')}`,
        desc: 'Describe practical lab and core concepts covered in this module.',
        topics: ['Core Concept', 'Hands-on Lab'],
      },
    ])
  }

  const addTopic = (idx) => {
    const val = (topicInputs[idx] || '').trim()
    if (!val) return
    const existing = modules[idx].topics || []
    if (!existing.includes(val)) {
      updateMod(idx, { topics: [...existing, val] })
    }
    setTopicInputs((t) => ({ ...t, [idx]: '' }))
  }

  const handleSave = () => {
    const cleaned = modules.map((m, i) => ({
      ...m,
      num: String(i + 1).padStart(2, '0'),
    }))
    updateCourse(activeCourse.id, { ...activeCourse, modules: cleaned })
    setDirty(false)
    addToast({
      title: 'Curriculum saved',
      description: `Updated ${cleaned.length} modules for "${activeCourse.title}".`,
      type: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            10-Module Curriculum Builder
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select any discipline to reorder modules, edit descriptions, and manage topic chips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              downloadCoursesDataJs()
              addToast({
                title: 'Exported courses-data.js',
                description: 'All curriculum updates included in export.',
                type: 'success',
              })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/40"
          >
            <Download className="h-3.5 w-3.5 text-cyan-500" />
            Export courses-data.js
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleSave}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
          >
            <Save className="h-3.5 w-3.5" />
            {dirty ? 'Save Unsaved Changes' : 'Saved'}
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Course Selector List */}
        <aside className="lg:col-span-4 glass-card rounded-2xl p-3 space-y-1.5 h-fit">
          <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Select Course ({courses.length})
          </p>
          {courses.map((c) => {
            const active = c.id === activeCourse.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCourse(c)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-white'
                    : 'border border-transparent hover:bg-slate-100/70 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-cyan-300">
                  <CourseIcon name={c.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{c.title}</p>
                  <p className="font-mono-num text-[10px] text-slate-400">
                    {c.modules.length} Modules • {c.duration}
                  </p>
                </div>
                {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />}
              </button>
            )
          })}
        </aside>

        {/* Module Editor Stack */}
        <div className="lg:col-span-8 space-y-4">
          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Layers className="h-5 w-5 text-indigo-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeCourse.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Editing <span className="font-mono-num font-bold">{modules.length}</span> syllabus modules
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addMod}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25"
            >
              <Plus className="h-3.5 w-3.5" /> Add Module
            </button>
          </div>

          <div className="space-y-3">
            {modules.map((mod, idx) => (
              <motion.div
                key={`${mod.num}-${idx}`}
                layout
                className="glass-card rounded-2xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 font-mono-num text-xs font-bold text-indigo-600 dark:text-cyan-300">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) => updateMod(idx, { title: e.target.value })}
                      className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMod(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMod(idx, 1)}
                      disabled={idx === modules.length - 1}
                      aria-label="Move down"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteIdx(idx)}
                      aria-label="Delete module"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={mod.desc}
                  onChange={(e) => updateMod(idx, { desc: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                />

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={topicInputs[idx] || ''}
                      onChange={(e) =>
                        setTopicInputs((t) => ({ ...t, [idx]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addTopic(idx)
                        }
                      }}
                      placeholder="Add topic pill (press Enter)..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTopic(idx)}
                      className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-cyan-300"
                    >
                      Add Topic
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(mod.topics || []).map((tp, tIdx) => (
                      <span
                        key={`${tp}-${tIdx}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-200"
                      >
                        {tp}
                        <button
                          type="button"
                          onClick={() =>
                            updateMod(idx, {
                              topics: mod.topics.filter((_, ti) => ti !== tIdx),
                            })
                          }
                          aria-label={`Remove ${tp}`}
                          className="hover:text-rose-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteIdx !== null}
        title="Delete Syllabus Module?"
        description={`Remove Module ${String((deleteIdx ?? 0) + 1).padStart(2, '0')} from "${activeCourse.title}"?`}
        confirmLabel="Delete Module"
        onConfirm={() => {
          setDirty(true)
          setModules((prev) =>
            prev
              .filter((_, i) => i !== deleteIdx)
              .map((m, i) => ({ ...m, num: String(i + 1).padStart(2, '0') }))
          )
          setDeleteIdx(null)
        }}
        onCancel={() => setDeleteIdx(null)}
      />
    </div>
  )
}
