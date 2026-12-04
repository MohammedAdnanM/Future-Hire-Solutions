import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Layers,
  Search,
  Wrench,
  X,
} from 'lucide-react'
import { useCourses } from '../../context/CourseContext'
import { CATEGORY_META, CourseIcon } from '../common/CourseIcon'

export default function CommandSearchModal({ isOpen, onClose, onSelectCourse }) {
  const { courses } = useCourses()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isOpen])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const items = []

    courses.forEach((course) => {
      const courseMatches =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.id.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.badge.toLowerCase().includes(q) ||
        course.tools.some((t) => t.toLowerCase().includes(q)) ||
        course.roles.some((r) => r.toLowerCase().includes(q))

      if (courseMatches) {
        const matchedTool = q
          ? course.tools.find((t) => t.toLowerCase().includes(q))
          : null
        const matchedRole = q
          ? course.roles.find((r) => r.toLowerCase().includes(q))
          : null

        items.push({
          type: 'course',
          id: `course-${course.id}`,
          course,
          title: course.title,
          subtitle: matchedTool
            ? `Tool match: ${matchedTool} • ${course.price}`
            : matchedRole
            ? `Career role: ${matchedRole} • ${course.duration}`
            : `${CATEGORY_META[course.category]?.shortLabel || course.category} • ${course.modules.length} modules • ${course.price}`,
        })
      }

      if (q) {
        course.modules.forEach((mod) => {
          const modMatches =
            mod.title.toLowerCase().includes(q) ||
            mod.desc.toLowerCase().includes(q) ||
            mod.topics.some((tp) => tp.toLowerCase().includes(q))
          if (modMatches) {
            items.push({
              type: 'module',
              id: `mod-${course.id}-${mod.num}`,
              course,
              module: mod,
              title: `Module ${mod.num}: ${mod.title}`,
              subtitle: `${course.title} • ${mod.topics.slice(0, 3).join(', ')}`,
            })
          }
        })
      }
    })

    return items.slice(0, 14)
  }, [courses, query])

  const handleClose = useCallback(() => {
    setQuery('')
    setActiveIndex(0)
    onClose()
  }, [onClose])

  const handleChoose = useCallback(
    (item) => {
      if (!item) return
      handleClose()
      if (onSelectCourse) {
        onSelectCourse(item.course)
      } else {
        navigate(`/admin/courses?preview=${encodeURIComponent(item.course.id)}`)
      }
    },
    [handleClose, navigate, onSelectCourse]
  )

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        )
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault()
        handleChoose(results[activeIndex])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, results, activeIndex, handleClose, handleChoose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global Command Search"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.18 }}
            className="glass-card relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 text-indigo-500 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search courses, modules, tools (Kali Linux, Splunk, Solidity, TensorFlow, Tally Prime) or roles..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-md p-1 text-slate-400 hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                ESC
              </kbd>
            </div>

            {!query && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/70 dark:border-white/5 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="mr-1 font-medium">Quick tags:</span>
                {['Kali Linux', 'Splunk', 'Solidity', 'TensorFlow', 'Tally Prime', 'SOC Analyst'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500/40 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            )}

            <div className="max-h-[54vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  No courses, modules, tools, or career roles matched “{query}”.
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => {
                    const isActive = idx === activeIndex
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleChoose(item)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-indigo-500/15 text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5'
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            item.type === 'course'
                              ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-500 dark:text-indigo-300'
                              : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300'
                          }`}
                        >
                          {item.type === 'course' ? (
                            <CourseIcon name={item.course.icon} className="h-4 w-4" />
                          ) : (
                            <Layers className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold">{item.title}</p>
                            <span className="shrink-0 rounded-md bg-slate-200/70 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300">
                              {item.type}
                            </span>
                          </div>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isActive ? 'translate-x-0.5 text-indigo-400' : 'text-slate-400 opacity-50'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> {courses.length} Courses
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wrench className="h-3 w-3" /> Tools & Roles Indexed
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <Briefcase className="h-3 w-3" /> Live Syllabus
                </span>
              </div>
              <span className="font-mono-num">↑↓ Navigate • ↵ Open</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
