import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit3,
  ExternalLink,
  GraduationCap,
  Layers,
  Monitor,
  Star,
  Wrench,
  X,
} from 'lucide-react'
import { CATEGORY_META, CourseIcon } from '../common/CourseIcon'

export default function CoursePreviewDrawer({
  course,
  isOpen,
  onClose,
  onEdit,
}) {
  const [openModuleState, setOpenModuleState] = useState({ courseId: null, idx: 0 })
  const [imgErrId, setImgErrId] = useState(null)

  const openModuleIdx =
    openModuleState.courseId === course?.id ? openModuleState.idx : 0
  const imgError = imgErrId === course?.id

  useEffect(() => {
    if (!isOpen) return
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isOpen, onClose])

  if (!course) return null
  const catMeta = CATEGORY_META[course.category] || CATEGORY_META.tech

  const handleTestEnrollForm = () => {
    if (typeof window.openEnrollmentForm === 'function') {
      window.openEnrollmentForm(course.formValue || course.title)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Syllabus preview for ${course.title}`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-white/10 shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500 dark:text-cyan-400">
                  <CourseIcon name={course.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                    ID: {course.id}
                  </p>
                  <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
                    {course.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onEdit(course)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Hero Cover + Quick Pricing */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
                {course.img && !imgError ? (
                  <img
                    src={course.img}
                    alt={course.title}
                    onError={() => setImgErrId(course.id)}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-indigo-600/30 via-slate-900 to-cyan-600/30">
                    <CourseIcon name={course.icon} className="h-14 w-14 text-cyan-300/70" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 text-white">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${catMeta.pillClass}`}
                      >
                        {catMeta.label}
                      </span>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md">
                        {course.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-slate-200">
                      {course.level} • {course.mode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-num text-2xl font-extrabold text-cyan-300">
                      {course.price}
                    </p>
                    <p className="font-mono-num text-xs text-slate-300">
                      EMI {course.emi}
                    </p>
                  </div>
                </div>
              </div>

              {/* Meta KPI strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-500" /> Duration
                  </p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                    {course.duration}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-cyan-500" /> Syllabus
                  </p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                    {course.modules.length} Modules
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-400" /> Rating
                  </p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                    {course.rating} / 5.0
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Monitor className="h-3.5 w-3.5 text-emerald-500" /> Delivery
                  </p>
                  <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-white">
                    {course.mode}
                  </p>
                </div>
              </div>

              {/* Overview & Outcomes */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Program Overview
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {course.overview || course.desc}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                      <GraduationCap className="h-4 w-4 text-indigo-500" /> Eligibility
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {course.eligibility}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                      <Award className="h-4 w-4 text-emerald-500" /> Certification
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {course.certification}
                    </p>
                  </div>
                </div>
              </div>

              {/* Career Roles */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Briefcase className="h-3.5 w-3.5 text-cyan-500" /> Target Career Roles
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {course.roles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {role}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tools & Stack */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Wrench className="h-3.5 w-3.5 text-indigo-500" /> Tools & Technologies Covered
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {course.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* 10-Module Accordion */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Interactive Syllabus ({course.modules.length} Modules)
                  </h3>
                  <span className="font-mono-num text-[11px] text-indigo-500 dark:text-cyan-400">
                    formValue: {course.formValue}
                  </span>
                </div>

                <div className="space-y-2">
                  {course.modules.map((mod, idx) => {
                    const isExpanded = openModuleIdx === idx
                    return (
                      <div
                        key={`${mod.num}-${idx}`}
                        className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenModuleState({
                              courseId: course.id,
                              idx: isExpanded ? -1 : idx,
                            })
                          }
                          aria-expanded={isExpanded}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 font-mono-num text-xs font-bold text-indigo-600 dark:text-cyan-300">
                              {String(mod.num).replace(/^module\s*/i, '').padStart(2, '0')}
                            </span>
                            <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {mod.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-indigo-400' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="border-t border-slate-200/70 dark:border-white/5 px-4 py-3 space-y-2.5">
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {mod.desc}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {mod.topics.map((topic, tIdx) => (
                                    <span
                                      key={`${topic}-${tIdx}`}
                                      className="rounded-md bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10 px-5 py-3.5 bg-slate-50/90 dark:bg-[#090D16]/90">
              <button
                type="button"
                onClick={handleTestEnrollForm}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <ExternalLink className="h-3.5 w-3.5 text-cyan-500" />
                Test Enroll Link
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
