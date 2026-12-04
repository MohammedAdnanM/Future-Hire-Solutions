import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Clock,
  Download,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import { parsePriceNumber, parseWeeks } from '../data/coursesData'
import { CATEGORY_META, CourseIcon } from '../components/common/CourseIcon'
import { CourseCardSkeleton, TableRowsSkeleton } from '../components/common/SkeletonLoader'
import ConfirmModal from '../components/common/ConfirmModal'
import CoursePreviewDrawer from '../components/courses/CoursePreviewDrawer'
import CourseEditorModal from '../components/courses/CourseEditorModal'

const CATEGORY_TABS = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'tech', label: 'Tech' },
  { id: 'data', label: 'Data' },
  { id: 'business', label: 'Business' },
]

export default function CoursesPage() {
  const {
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    downloadCoursesDataJs,
    resetToOriginalCourses,
  } = useCourses()
  const { addToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [viewMode, setViewMode] = useState('grid')
  const [isLoading, setIsLoading] = useState(true)

  const [previewCourse, setPreviewCourse] = useState(() => {
    const previewId = searchParams.get('preview')
    return previewId ? courses.find((c) => c.id === previewId) || null : null
  })
  const [editorOpen, setEditorOpen] = useState(
    () => searchParams.get('action') === 'new'
  )
  const [editingCourse, setEditingCourse] = useState(null)
  const [courseToDelete, setCourseToDelete] = useState(null)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [brokenImgs, setBrokenImgs] = useState({})

  // Initial shimmer load + clean URL query triggers
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 260)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const action = searchParams.get('action')
    const previewId = searchParams.get('preview')
    if (!action && !previewId) return
    const timer = setTimeout(() => {
      if (action === 'new') {
        setEditingCourse(null)
        setEditorOpen(true)
      } else if (previewId) {
        const found = courses.find((c) => c.id === previewId)
        if (found) setPreviewCourse(found)
      }
      setSearchParams({}, { replace: true })
    }, 0)
    return () => clearTimeout(timer)
  }, [searchParams, courses, setSearchParams])

  const levels = useMemo(() => {
    const set = new Set(courses.map((c) => c.level).filter(Boolean))
    return ['all', ...Array.from(set)]
  }, [courses])

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = courses.filter((c) => {
      if (category !== 'all' && c.category !== category) return false
      if (levelFilter !== 'all' && c.level !== levelFilter) return false
      if (q) {
        const match =
          c.title.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.desc.toLowerCase().includes(q) ||
          c.tools.some((t) => t.toLowerCase().includes(q)) ||
          c.roles.some((r) => r.toLowerCase().includes(q))
        if (!match) return false
      }
      return true
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => parsePriceNumber(a.price) - parsePriceNumber(b.price))
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => parsePriceNumber(b.price) - parsePriceNumber(a.price))
    }
    if (sortBy === 'rating-desc') {
      return [...list].sort((a, b) => Number(b.rating) - Number(a.rating))
    }
    if (sortBy === 'duration-desc') {
      return [...list].sort((a, b) => parseWeeks(b.duration) - parseWeeks(a.duration))
    }
    return list
  }, [courses, category, levelFilter, search, sortBy])

  const handleCategorySwitch = (id) => {
    setCategory(id)
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 180)
  }

  const handleSaveCourse = (payload, originalId) => {
    if (originalId) {
      updateCourse(originalId, payload)
      addToast({
        title: 'Course updated',
        description: `"${payload.title}" (${payload.modules.length} modules) saved.`,
        type: 'success',
      })
    } else {
      addCourse(payload)
      addToast({
        title: 'Course created',
        description: `"${payload.title}" added to Future Hire repository.`,
        type: 'success',
      })
    }
    setEditorOpen(false)
    setEditingCourse(null)
  }

  const handleConfirmDelete = () => {
    if (!courseToDelete) return
    deleteCourse(courseToDelete.id)
    addToast({
      title: 'Course deleted',
      description: `"${courseToDelete.title}" removed from active catalog.`,
      type: 'warning',
    })
    setCourseToDelete(null)
  }

  const handleConfirmReset = async () => {
    await resetToOriginalCourses()
    setResetModalOpen(false)
    addToast({
      title: 'Repository restored',
      description: 'Restored original courses & modules from courses-data.js.',
      type: 'info',
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Courses & Disciplines ({filteredCourses.length})
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Edit pricing, tools, career outcomes, and 10-module syllabi synced to{' '}
            <code className="font-mono-num text-indigo-500 dark:text-cyan-400">courses-data.js</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-500/40 hover:text-amber-500 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Original
          </button>

          <button
            type="button"
            onClick={() => {
              downloadCoursesDataJs()
              addToast({
                title: 'Downloaded courses-data.js',
                description: `Exported ${courses.length} courses cleanly.`,
                type: 'success',
              })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export courses-data.js
          </button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => {
              setEditingCourse(null)
              setEditorOpen(true)
            }}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            New Course
          </motion.button>
        </div>
      </div>

      {/* Category Tabs + Controls Bar */}
      <div className="glass-card rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-3">
          {/* Sliding underline tabs */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id
              const count =
                tab.id === 'all'
                  ? courses.length
                  : courses.filter((c) => c.category === tab.id).length
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategorySwitch(tab.id)}
                  className={`relative whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-indigo-600 dark:text-cyan-300'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                  <span className="ml-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 px-1.5 py-0.5 font-mono-num text-[10px]">
                    {count}
                  </span>
                  {active && (
                    <motion.div
                      layoutId="course-cat-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Grid vs Table toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Card Grid View"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Compact Table View"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>
        </div>

        {/* Search, Level, Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title, ID, tool (Splunk, Tally Prime), or career role..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by skill level"
            className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
          >
            {levels.map((lv) => (
              <option key={lv} value={lv}>
                {lv === 'all' ? 'All Skill Levels' : lv}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort courses"
            className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value="default">Sort: Repository Order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: Highest First</option>
            <option value="duration-desc">Duration: Longest First</option>
          </select>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <CourseCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl">
            <TableRowsSkeleton rows={6} />
          </div>
        )
      ) : filteredCourses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No courses matched your current filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all')
              setSearch('')
              setLevelFilter('all')
            }}
            className="mt-3 rounded-xl bg-indigo-500/15 px-4 py-2 text-xs font-semibold text-indigo-500 dark:text-cyan-300"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredCourses.map((course, idx) => {
              const catMeta = CATEGORY_META[course.category] || CATEGORY_META.tech
              return (
                <motion.article
                  key={course.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.25) }}
                  onClick={() => setPreviewCourse(course)}
                  className="group glass-card glow-card cursor-pointer rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image + Hover Action Overlay */}
                    <div className="relative h-44 overflow-hidden bg-slate-900">
                      {course.img && !brokenImgs[course.id] ? (
                        <img
                          src={course.img}
                          alt={course.title}
                          onError={() =>
                            setBrokenImgs((b) => ({ ...b, [course.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-600/30 to-cyan-600/30">
                          <CourseIcon name={course.icon} className="h-12 w-12 text-cyan-300/80" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${catMeta.pillClass}`}
                        >
                          {catMeta.shortLabel}
                        </span>
                        <span className="rounded-full bg-slate-950/70 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                          {course.badge}
                        </span>
                      </div>

                      {/* Hover Quick-Action Floating Pills */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewCourse(course)}
                          className="inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-slate-900/90 px-3 py-1 text-[11px] font-bold text-slate-900 dark:text-white shadow-lg hover:bg-indigo-500 hover:text-white transition-colors"
                        >
                          <Eye className="h-3 w-3" /> Preview Syllabus
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse(course)
                              setEditorOpen(true)
                            }}
                            aria-label={`Edit ${course.title}`}
                            className="rounded-full bg-white/95 dark:bg-slate-900/90 p-1.5 text-slate-700 dark:text-slate-200 shadow-lg hover:bg-indigo-600 hover:text-white transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCourseToDelete(course)}
                            aria-label={`Delete ${course.title}`}
                            className="rounded-full bg-white/95 dark:bg-slate-900/90 p-1.5 text-rose-500 shadow-lg hover:bg-rose-600 hover:text-white transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4.5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-cyan-300">
                            <CourseIcon name={course.icon} className="h-4.5 w-4.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono-num text-[10px] text-slate-400 truncate">
                              {course.id}
                            </p>
                            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                              {course.title}
                            </h3>
                          </div>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/12 px-2 py-0.5 font-mono-num text-xs font-bold text-amber-500">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {course.rating}
                        </span>
                      </div>

                      <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {course.desc}
                      </p>

                      {/* Top Tools Chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {course.tools.slice(0, 4).map((tool) => (
                          <span
                            key={tool}
                            className="rounded-md border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                          >
                            {tool}
                          </span>
                        ))}
                        {course.tools.length > 4 && (
                          <span className="rounded-md px-1.5 py-0.5 font-mono-num text-[11px] text-slate-400">
                            +{course.tools.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Pricing & Duration */}
                  <div className="flex items-center justify-between border-t border-slate-200/70 dark:border-white/[0.06] px-4.5 py-3 bg-slate-50/70 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Clock className="h-3.5 w-3.5 text-indigo-500" />
                        {course.duration}
                      </span>
                      <span className="font-mono-num">
                        {course.modules.length} Mod
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-mono-num text-sm font-extrabold text-slate-900 dark:text-cyan-300">
                        {course.price}
                      </span>
                      <span className="ml-1.5 font-mono-num text-[11px] text-slate-400">
                        ({course.emi})
                      </span>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>
      ) : (
        /* Compact Data Table View */
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold">Course / ID</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Duration & Level</th>
                  <th className="px-4 py-3 font-semibold">Modules</th>
                  <th className="px-4 py-3 font-semibold">Price / EMI</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                {filteredCourses.map((course) => {
                  const catMeta = CATEGORY_META[course.category] || CATEGORY_META.tech
                  return (
                    <tr
                      key={course.id}
                      onClick={() => setPreviewCourse(course)}
                      className="cursor-pointer hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500 dark:text-cyan-300">
                            <CourseIcon name={course.icon} className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {course.title}
                            </p>
                            <p className="font-mono-num text-[11px] text-slate-400">
                              {course.id} • {course.tools.slice(0, 3).join(', ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.pillClass}`}
                        >
                          {catMeta.shortLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                          {course.duration}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {course.level}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                        {course.modules.length} Modules
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono-num font-bold text-slate-900 dark:text-cyan-300">
                          {course.price}
                        </p>
                        <p className="font-mono-num text-[11px] text-slate-400">
                          {course.emi}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-500">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {course.rating}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewCourse(course)}
                            aria-label="Preview syllabus"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-500/15 hover:text-indigo-500"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse(course)
                              setEditorOpen(true)
                            }}
                            aria-label="Edit course"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-500/15 hover:text-indigo-500"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCourseToDelete(course)}
                            aria-label="Delete course"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Drawers & Modals */}
      <CoursePreviewDrawer
        course={previewCourse}
        isOpen={Boolean(previewCourse)}
        onClose={() => setPreviewCourse(null)}
        onEdit={(c) => {
          setEditingCourse(c)
          setEditorOpen(true)
        }}
      />

      <CourseEditorModal
        isOpen={editorOpen}
        initialCourse={editingCourse}
        onClose={() => {
          setEditorOpen(false)
          setEditingCourse(null)
        }}
        onSave={handleSaveCourse}
      />

      <ConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="Delete Course Track?"
        description={`Are you sure you want to delete "${courseToDelete?.title}" (${courseToDelete?.modules?.length || 0} modules)? You can always restore defaults using "Reset to Original".`}
        confirmLabel="Delete Course"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />

      <ConfirmModal
        isOpen={resetModalOpen}
        title="Reset to Original courses-data.js?"
        description="This will discard local course edits and reload all original 10 disciplines and 100 syllabus modules from courses-data.js."
        confirmLabel="Reset Repository"
        variant="warning"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  )
}
