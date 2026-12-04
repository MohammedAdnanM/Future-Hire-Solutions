import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRight,
  BookOpen,
  Download,
  Eye,
  Layers,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { formatINR, parsePriceNumber } from '../data/coursesData'
import AnimatedCounter from '../components/common/AnimatedCounter'
import CoursePreviewDrawer from '../components/courses/CoursePreviewDrawer'
import CourseEditorModal from '../components/courses/CourseEditorModal'
import IndiaEnrollmentMap from '../components/dashboard/IndiaEnrollmentMap'

const TREND_SERIES = {
  '7D': [
    { label: 'Mon', enrollments: 14, revenue: 4.1 },
    { label: 'Tue', enrollments: 19, revenue: 5.4 },
    { label: 'Wed', enrollments: 17, revenue: 4.9 },
    { label: 'Thu', enrollments: 24, revenue: 6.8 },
    { label: 'Fri', enrollments: 29, revenue: 8.2 },
    { label: 'Sat', enrollments: 34, revenue: 9.7 },
    { label: 'Sun', enrollments: 28, revenue: 7.9 },
  ],
  '30D': [
    { label: 'Wk 1', enrollments: 68, revenue: 19.2 },
    { label: 'Wk 2', enrollments: 82, revenue: 23.4 },
    { label: 'Wk 3', enrollments: 95, revenue: 27.1 },
    { label: 'Wk 4', enrollments: 118, revenue: 33.8 },
  ],
  '6M': [
    { label: 'Jul', enrollments: 190, revenue: 52.4 },
    { label: 'Aug', enrollments: 224, revenue: 61.9 },
    { label: 'Sep', enrollments: 248, revenue: 69.2 },
    { label: 'Oct', enrollments: 285, revenue: 79.8 },
    { label: 'Nov', enrollments: 322, revenue: 91.5 },
    { label: 'Dec', enrollments: 364, revenue: 103.6 },
  ],
  '1Y': [
    { label: 'Q1', enrollments: 540, revenue: 148.0 },
    { label: 'Q2', enrollments: 690, revenue: 191.5 },
    { label: 'Q3', enrollments: 845, revenue: 236.0 },
    { label: 'Q4', enrollments: 1020, revenue: 289.4 },
  ],
}

const LEAD_BADGE = {
  New: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  'Counseling Scheduled':
    'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  Enrolled:
    'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  Closed: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/25',
}

function GlassChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="glass-card rounded-xl border border-slate-200 dark:border-white/15 px-3.5 py-2.5 shadow-2xl text-xs">
      <p className="font-bold text-slate-900 dark:text-white mb-1">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono-num font-bold text-slate-900 dark:text-white">
            {entry.name.toLowerCase().includes('revenue')
              ? `₹${entry.value}L`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { courses, leads, stats, downloadCoursesDataJs, updateCourse } = useCourses()
  const { isDark } = useTheme()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [timeframe, setTimeframe] = useState('6M')
  const [previewCourse, setPreviewCourse] = useState(null)
  const [editingCourse, setEditingCourse] = useState(null)

  const categoryPieData = useMemo(() => {
    const groups = [
      { key: 'tech', name: 'Tech', color: '#6366F1' },
      { key: 'data', name: 'Data & AI', color: '#06B6D4' },
      { key: 'business', name: 'Business', color: '#10B981' },
    ]
    return groups.map((g) => {
      const list = stats.byCategory[g.key] || []
      const avg =
        list.length > 0
          ? Math.round(list.reduce((s, c) => s + parsePriceNumber(c.price), 0) / list.length)
          : 0
      return {
        name: g.name,
        value: list.length,
        avgPrice: avg,
        color: g.color,
      }
    })
  }, [stats.byCategory])

  const demandBarData = useMemo(() => {
    return courses.slice(0, 8).map((c) => {
      const leadHits = leads.filter((l) => l.courseId === c.id).length
      const baseDemand = Math.round(Number(c.rating) * 34 + leadHits * 18)
      return {
        name: c.title.split('&')[0].trim().slice(0, 18),
        fullName: c.title,
        enrollments: baseDemand,
        rating: c.rating,
      }
    })
  }, [courses, leads])

  const kpiCards = [
    {
      title: 'Total Active Courses',
      value: stats.totalCourses,
      decimals: 0,
      icon: BookOpen,
      accent: 'from-indigo-500 to-violet-500',
      sub: `${stats.byCategory.tech.length} Tech • ${stats.byCategory.data.length} Data • ${stats.byCategory.business.length} Business`,
      actionLabel: 'Manage Catalog',
      onClick: () => navigate('/admin/courses'),
    },
    {
      title: 'Total Syllabus Modules',
      value: stats.totalModules,
      decimals: 0,
      icon: Layers,
      accent: 'from-cyan-500 to-sky-500',
      sub: `${(stats.totalModules / Math.max(stats.totalCourses, 1)).toFixed(0)} modules avg per track`,
      actionLabel: 'Open Builder',
      onClick: () => navigate('/admin/curriculum'),
    },
    {
      title: 'Average Course Rating',
      value: Number(stats.avgRating),
      decimals: 2,
      suffix: ' / 5.0',
      icon: Star,
      accent: 'from-amber-500 to-orange-500',
      sub: `Avg Tuition ${formatINR(stats.avgPrice)}`,
      actionLabel: 'View Analytics',
      onClick: () => navigate('/admin/analytics'),
    },
    {
      title: 'Enrollment Pipeline',
      value: stats.activePipeline,
      decimals: 0,
      icon: Users,
      accent: 'from-emerald-500 to-teal-500',
      sub: `${stats.enrolledLeads} Enrolled • ${stats.conversionRate}% conversion`,
      actionLabel: 'Review Leads',
      onClick: () => navigate('/admin/enrollments'),
    },
  ]

  const gridStroke = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)'
  const axisTick = isDark ? '#94a3b8' : '#64748b'

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Platform Command Overview
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real-time metrics synchronized with{' '}
            <code className="font-mono-num text-indigo-500 dark:text-cyan-400">
              courses-data.js
            </code>{' '}
            and enrollment leads.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => {
            downloadCoursesDataJs()
            addToast({
              title: 'Exported courses-data.js',
              description: `Synchronized ${courses.length} courses & ${stats.totalModules} modules.`,
              type: 'success',
            })
          }}
          className="btn-sheen inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-all"
        >
          <Download className="h-3.5 w-3.5" />
          Export courses-data.js
        </motion.button>
      </div>

      {/* 4 Animated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="group glass-card glow-card rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {kpi.title}
                  </p>
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedCounter
                      value={kpi.value}
                      decimals={kpi.decimals}
                      suffix={kpi.suffix || ''}
                    />
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.accent} text-white shadow-lg`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
                <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {kpi.sub}
                </span>
                <button
                  type="button"
                  onClick={kpi.onClick}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-cyan-300 opacity-90 group-hover:opacity-100 hover:bg-indigo-500/20 transition-all"
                >
                  {kpi.actionLabel}
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Pan-India 3D Enrollment Map */}
      <IndiaEnrollmentMap />

      {/* Charts Row 1: Enrollment & Revenue Trend + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* AreaChart */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-card rounded-2xl p-5 lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-indigo-500" />
                Enrollment & Revenue Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cohort enrollments vs realized tuition (₹ Lakhs)
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.03] p-1">
              {['7D', '30D', '6M', '1Y'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono-num font-bold transition-colors ${
                    timeframe === tf
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_SERIES[timeframe]} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradEnroll" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<GlassChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="enrollments"
                  name="Enrollments"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  fill="url(#gradEnroll)"
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹L)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fill="url(#gradRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="glass-card rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Category Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Programs & avg pricing by discipline
            </p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categoryPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<GlassChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {categoryPieData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl bg-slate-100/70 dark:bg-white/[0.03] px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name} ({item.value})
                </span>
                <span className="font-mono-num text-slate-500 dark:text-slate-400">
                  Avg {formatINR(item.avgPrice)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Row 2: Course Demand Comparison + Recent Inquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Horizontal BarChart */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card rounded-2xl p-5 xl:col-span-2"
        >
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Course Demand Comparison
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active demand index across flagship tracks
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={demandBarData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={118}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<GlassChartTooltip />} />
                <Bar
                  dataKey="enrollments"
                  name="Demand Score"
                  radius={[0, 8, 8, 0]}
                  fill="#6366F1"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Inquiries Table */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="glass-card rounded-2xl p-5 xl:col-span-3"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Enrollment Inquiries
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click preview to inspect the associated 10-module syllabus
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/enrollments')}
              className="text-xs font-semibold text-indigo-600 dark:text-cyan-400 hover:underline"
            >
              View All Leads →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="pb-2.5 font-semibold">Candidate</th>
                  <th className="pb-2.5 font-semibold">Course Track</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                {leads.slice(0, 6).map((lead) => {
                  const matchedCourse = courses.find((c) => c.id === lead.courseId)
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-100/60 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {lead.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {lead.city} • {lead.source}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-700 dark:text-slate-200">
                          {lead.courseName}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            LEAD_BADGE[lead.status] || LEAD_BADGE.New
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {matchedCourse && (
                          <button
                            type="button"
                            onClick={() => setPreviewCourse(matchedCourse)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/40 hover:text-indigo-500 dark:hover:text-cyan-300 transition-colors"
                          >
                            <Eye className="h-3 w-3" /> Preview
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      <CoursePreviewDrawer
        course={previewCourse}
        isOpen={Boolean(previewCourse)}
        onClose={() => setPreviewCourse(null)}
        onEdit={(c) => setEditingCourse(c)}
      />

      <CourseEditorModal
        isOpen={Boolean(editingCourse)}
        initialCourse={editingCourse}
        onClose={() => setEditingCourse(null)}
        onSave={(payload, originalId) => {
          updateCourse(originalId, payload)
          setEditingCourse(null)
          addToast({
            title: 'Course updated',
            description: `${payload.title} saved to repository.`,
            type: 'success',
          })
        }}
      />
    </div>
  )
}
