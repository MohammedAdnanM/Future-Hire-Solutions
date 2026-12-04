import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Award, IndianRupee, Star, TrendingUp } from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useTheme } from '../context/ThemeContext'
import { formatINR, parsePriceNumber, parseWeeks } from '../data/coursesData'
import AnimatedCounter from '../components/common/AnimatedCounter'

const CONVERSION_FUNNEL = [
  { stage: 'Website Visitors', count: 4820 },
  { stage: 'Syllabus Downloads', count: 1490 },
  { stage: 'Form Inquiries', count: 412 },
  { stage: 'Counseling Calls', count: 248 },
  { stage: 'Enrolled Students', count: 136 },
]

const MONTHLY_COHORT_METRICS = [
  { month: 'Jul', tech: 48, data: 52, business: 34 },
  { month: 'Aug', tech: 55, data: 64, business: 41 },
  { month: 'Sep', tech: 62, data: 71, business: 48 },
  { month: 'Oct', tech: 74, data: 82, business: 53 },
  { month: 'Nov', tech: 86, data: 94, business: 61 },
  { month: 'Dec', tech: 98, data: 109, business: 69 },
]

export default function AnalyticsPage() {
  const { courses, leads, stats } = useCourses()
  const { isDark } = useTheme()

  const gridStroke = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)'
  const axisTick = isDark ? '#94a3b8' : '#64748b'

  const priceRatingData = useMemo(() => {
    return courses.map((c) => ({
      name: c.id,
      title: c.title,
      price: parsePriceNumber(c.price),
      weeks: parseWeeks(c.duration),
      rating: Number(c.rating),
      category: c.category,
    }))
  }, [courses])

  const totalCatalogValue = useMemo(
    () => courses.reduce((s, c) => s + parsePriceNumber(c.price), 0),
    [courses]
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Enrollment & Curriculum Analytics
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Deep-dive pricing, duration, discipline velocity, and student conversion funnels.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card glow-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Catalog Tuition Sum</span>
            <IndianRupee className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white">
            {formatINR(totalCatalogValue)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-500 font-semibold">
            Avg {formatINR(stats.avgPrice)} / track
          </p>
        </div>

        <div className="glass-card glow-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Average Alumni Rating</span>
            <Star className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <AnimatedCounter value={Number(stats.avgRating)} decimals={2} suffix=" / 5.0" />
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Across {courses.length} active programs
          </p>
        </div>

        <div className="glass-card glow-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Lead-to-Enrolled Rate</span>
            <TrendingUp className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <AnimatedCounter value={stats.conversionRate} suffix="%" />
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {stats.enrolledLeads} enrolled of {leads.length} tracked leads
          </p>
        </div>

        <div className="glass-card glow-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Avg Course Duration</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <AnimatedCounter
              value={
                courses.length
                  ? courses.reduce((s, c) => s + parseWeeks(c.duration), 0) / courses.length
                  : 0
              }
              decimals={1}
              suffix=" Wks"
            />
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {stats.totalModules} practical syllabus modules
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-5"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Enrollments by Discipline (6M Velocity)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Monthly cohort seats across Tech, Data & AI, and Business
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_COHORT_METRICS}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="tech" name="Tech" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="data" name="Data & AI" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="business" name="Business" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-card rounded-2xl p-5"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Tuition Fee Comparison (INR)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Program pricing benchmark across all {courses.length} tracks
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceRatingData} margin={{ bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisTick, fontSize: 10 }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: axisTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Tuition Fee']}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="price" radius={[8, 8, 0, 0]}>
                  {priceRatingData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.category === 'tech'
                          ? '#6366F1'
                          : entry.category === 'data'
                          ? '#06B6D4'
                          : '#10B981'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Funnel Bar */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Student Acquisition Funnel
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          End-to-end conversion from portal visit to confirmed batch enrollment
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {CONVERSION_FUNNEL.map((step, i) => {
            const pct = Math.round((step.count / CONVERSION_FUNNEL[0].count) * 100)
            return (
              <div
                key={step.stage}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-4"
              >
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  0{i + 1}. {step.stage}
                </p>
                <p className="mt-1 font-mono-num text-xl font-extrabold text-slate-900 dark:text-white">
                  {step.count.toLocaleString('en-IN')}
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono-num text-[11px] text-indigo-500 dark:text-cyan-300">
                  {pct}% of top funnel
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
