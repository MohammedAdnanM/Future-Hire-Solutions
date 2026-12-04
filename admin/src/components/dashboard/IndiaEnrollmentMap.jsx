import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import indiaMap from '@svg-maps/india'
import {
  Box,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react'
import { useCourses } from '../../context/CourseContext'

// Exact SVG coordinates inside @svg-maps/india viewBox="0 0 612 696"
const STATE_CENTROIDS = {
  ka: { cx: 171, cy: 528, hubCities: ['Bengaluru', 'Mysuru'] },
  mh: { cx: 178, cy: 438, hubCities: ['Mumbai', 'Pune'] },
  tg: { cx: 237, cy: 462, hubCities: ['Hyderabad'] },
  tn: { cx: 214, cy: 604, hubCities: ['Chennai', 'Coimbatore'] },
  dl: { cx: 186, cy: 210, hubCities: ['New Delhi'] },
  hr: { cx: 164, cy: 195, hubCities: ['Gurugram'] },
  up: { cx: 265, cy: 245, hubCities: ['Noida', 'Lucknow'] },
  gj: { cx: 94, cy: 360, hubCities: ['Ahmedabad', 'Surat'] },
  wb: { cx: 412, cy: 325, hubCities: ['Kolkata'] },
  kl: { cx: 168, cy: 618, hubCities: ['Kochi'] },
  rj: { cx: 126, cy: 257, hubCities: ['Jaipur'] },
  ap: { cx: 263, cy: 515, hubCities: ['Visakhapatnam'] },
  mp: { cx: 224, cy: 330, hubCities: ['Indore', 'Bhopal'] },
}

const CITY_TO_STATE = {
  bengaluru: 'ka',
  bangalore: 'ka',
  mysuru: 'ka',
  pune: 'mh',
  mumbai: 'mh',
  nagpur: 'mh',
  hyderabad: 'tg',
  chennai: 'tn',
  coimbatore: 'tn',
  gurugram: 'hr',
  gurgaon: 'hr',
  noida: 'up',
  lucknow: 'up',
  delhi: 'dl',
  'new delhi': 'dl',
  ahmedabad: 'gj',
  surat: 'gj',
  kolkata: 'wb',
  kochi: 'kl',
  trivandrum: 'kl',
  jaipur: 'rj',
  indore: 'mp',
  visakhapatnam: 'ap',
}

// Baseline regional cohort seats so the map immediately reflects multi-state presence alongside live leads
const REGIONAL_COHORT_SEEDS = {
  ka: { enrolledBase: 142, topCourse: 'Cyber Security & Ethical Hacking', growth: '+28%' },
  mh: { enrolledBase: 118, topCourse: 'Data Science & Applied AI', growth: '+24%' },
  tg: { enrolledBase: 94, topCourse: 'Data Engineering & Cloud Pipelines', growth: '+31%' },
  tn: { enrolledBase: 88, topCourse: 'Data Analytics & BI Mastery', growth: '+19%' },
  hr: { enrolledBase: 76, topCourse: 'Full-Stack Web Development', growth: '+22%' },
  up: { enrolledBase: 64, topCourse: 'Business Analysis & Product Strategy', growth: '+17%' },
  gj: { enrolledBase: 58, topCourse: 'Corporate Accounting, GST & Taxation', growth: '+21%' },
  wb: { enrolledBase: 52, topCourse: 'HR Analytics & Talent Acquisition', growth: '+15%' },
  kl: { enrolledBase: 46, topCourse: 'Blockchain & Web3 Engineering', growth: '+26%' },
  rj: { enrolledBase: 39, topCourse: 'Data Science & Applied AI', growth: '+18%' },
  dl: { enrolledBase: 82, topCourse: 'Digital Marketing & Growth AI', growth: '+20%' },
}

const STATE_NAMES = Object.fromEntries(
  indiaMap.locations.map((loc) => [loc.id, loc.name])
)

export default function IndiaEnrollmentMap() {
  const { leads } = useCourses()
  const navigate = useNavigate()

  const [is3D, setIs3D] = useState(true)
  const [selectedStateId, setSelectedStateId] = useState('ka')
  const [hoveredStateId, setHoveredStateId] = useState(null)

  const stateStats = useMemo(() => {
    const map = {}

    // Seed active regional hubs
    Object.entries(REGIONAL_COHORT_SEEDS).forEach(([stId, seed]) => {
      map[stId] = {
        id: stId,
        name: STATE_NAMES[stId] || stId.toUpperCase(),
        enrolledCount: seed.enrolledBase,
        pipelineCount: 0,
        liveLeads: [],
        topCourse: seed.topCourse,
        growth: seed.growth,
        cities: new Set(STATE_CENTROIDS[stId]?.hubCities || []),
        coords: STATE_CENTROIDS[stId],
      }
    })

    // Merge real-time leads from CourseContext
    leads.forEach((lead) => {
      const cityKey = (lead.city || '').trim().toLowerCase()
      const stId = CITY_TO_STATE[cityKey]
      if (!stId) return

      if (!map[stId]) {
        map[stId] = {
          id: stId,
          name: STATE_NAMES[stId] || stId.toUpperCase(),
          enrolledCount: 18,
          pipelineCount: 0,
          liveLeads: [],
          topCourse: lead.courseName,
          growth: '+14%',
          cities: new Set(STATE_CENTROIDS[stId]?.hubCities || []),
          coords: STATE_CENTROIDS[stId],
        }
      }

      map[stId].liveLeads.push(lead)
      if (lead.city) map[stId].cities.add(lead.city)
      if (lead.status === 'Enrolled') {
        map[stId].enrolledCount += 1
      } else if (lead.status !== 'Closed') {
        map[stId].pipelineCount += 1
      }
    })

    const list = Object.values(map)
      .map((item) => ({
        ...item,
        cities: Array.from(item.cities),
      }))
      .sort((a, b) => b.enrolledCount - a.enrolledCount)

    const totalEnrolled = list.reduce((s, item) => s + item.enrolledCount, 0)
    return {
      byId: Object.fromEntries(list.map((item) => [item.id, item])),
      ranked: list,
      totalEnrolled,
    }
  }, [leads])

  const activeId = hoveredStateId || selectedStateId
  const activeState = stateStats.byId[activeId] || stateStats.ranked[0]
  const hubCenter = STATE_CENTROIDS.ka // Primary academic hub (Bengaluru, Karnataka)

  const getTierColor = (enrolled) => {
    if (!enrolled) return null
    if (enrolled >= 110) return { hex: '#06B6D4', label: 'Tier 1 Hub', glow: 'rgba(6,182,212,0.75)' }
    if (enrolled >= 70) return { hex: '#6366F1', label: 'High Growth', glow: 'rgba(99,102,241,0.7)' }
    return { hex: '#10B981', label: 'Active Cluster', glow: 'rgba(16,185,129,0.65)' }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.16 }}
      className="glass-card rounded-2xl p-5 sm:p-6 overflow-hidden"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              <Sparkles className="h-3 w-3" /> Live Geo Telemetry
            </span>
            <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
              {stateStats.ranked.length} Active States
            </span>
          </div>
          <h3 className="mt-1.5 text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="h-4.5 w-4.5 text-indigo-500" />
            Pan-India Student Enrollment Map
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hover or click any state or 3D hologram beacon to inspect enrolled learners & active leads.
          </p>
        </div>

        {/* 3D Tilt Toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setIs3D(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                is3D
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Box className="h-3.5 w-3.5" /> 3D Hologram
            </button>
            <button
              type="button"
              onClick={() => setIs3D(false)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                !is3D
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" /> Flat 2D
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: 3D Map Canvas + State Telemetry Inspector & Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* Left: Interactive 3D Map Viewport */}
        <div className="xl:col-span-7 relative rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-gradient-to-b from-slate-100/80 via-slate-50/40 to-indigo-50/40 dark:from-[#0B1222] dark:via-[#080E1B] dark:to-[#0A1428] p-4 sm:p-6 overflow-hidden">
          {/* Subtle holographic radar grid backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-30"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 55%, rgba(6,182,212,0.18), transparent 62%), linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 32px 32px, 32px 32px',
            }}
          />

          {/* 3D Perspective Stage */}
          <div
            className="relative mx-auto w-full max-w-[490px] transition-transform duration-700 ease-out"
            style={{
              perspective: '1150px',
            }}
          >
            <div
              className="relative transition-transform duration-700 ease-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: is3D
                  ? 'rotateX(28deg) rotateZ(-5deg) scale(0.96)'
                  : 'rotateX(0deg) rotateZ(0deg) scale(1)',
              }}
            >
              {/* 3D Extruded Depth Shadow Slab underneath India SVG */}
              {is3D && (
                <svg
                  viewBox={indiaMap.viewBox}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-40 dark:opacity-70"
                  style={{
                    transform: 'translate3d(4px, 12px, -18px)',
                    filter: 'blur(2px)',
                  }}
                >
                  {indiaMap.locations.map((loc) => (
                    <path
                      key={`shadow-${loc.id}`}
                      d={loc.path}
                      fill="#0f172a"
                      stroke="rgba(99, 102, 241, 0.2)"
                      strokeWidth="1"
                    />
                  ))}
                </svg>
              )}

              {/* Primary Interactive India Country SVG */}
              <svg
                viewBox={indiaMap.viewBox}
                role="img"
                aria-label="Interactive India Student Enrollment Map"
                className="relative z-10 h-auto w-full drop-shadow-[0_12px_24px_rgba(6,182,212,0.14)]"
              >
                <defs>
                  <linearGradient id="stateActiveCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.82" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.88" />
                  </linearGradient>
                  <linearGradient id="stateHighIndigo" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4338CA" stopOpacity="0.68" />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity="0.72" />
                  </linearGradient>
                  <linearGradient id="stateEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#059669" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.65" />
                  </linearGradient>
                  <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* All 36 Indian States & UTs */}
                {indiaMap.locations.map((loc) => {
                  const st = stateStats.byId[loc.id]
                  const isActive = activeId === loc.id
                  const tier = st ? getTierColor(st.enrolledCount) : null

                  let fill = 'rgba(148, 163, 184, 0.16)'
                  if (st) {
                    if (st.enrolledCount >= 110) fill = 'url(#stateActiveCyan)'
                    else if (st.enrolledCount >= 70) fill = 'url(#stateHighIndigo)'
                    else fill = 'url(#stateEmerald)'
                  }

                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      fill={fill}
                      stroke={
                        isActive
                          ? '#22D3EE'
                          : st
                          ? 'rgba(255,255,255,0.35)'
                          : 'rgba(148,163,184,0.28)'
                      }
                      strokeWidth={isActive ? 2 : 0.85}
                      onMouseEnter={() => st && setHoveredStateId(loc.id)}
                      onMouseLeave={() => setHoveredStateId(null)}
                      onClick={() => st && setSelectedStateId(loc.id)}
                      className={`transition-all duration-200 ${
                        st ? 'cursor-pointer hover:brightness-125' : 'opacity-70'
                      }`}
                      style={
                        isActive && tier
                          ? { filter: 'url(#neonGlow)' }
                          : undefined
                      }
                    >
                      <title>
                        {loc.name}
                        {st ? ` — ${st.enrolledCount} Enrolled Students` : ''}
                      </title>
                    </path>
                  )
                })}

                {/* Animated Telemetry Arcs from Bengaluru Hub to Top States */}
                {stateStats.ranked
                  .filter((st) => st.id !== 'ka' && st.coords)
                  .slice(0, 7)
                  .map((st, idx) => {
                    const midX = (hubCenter.cx + st.coords.cx) / 2 - (idx % 2 === 0 ? 22 : -22)
                    const midY = Math.min(hubCenter.cy, st.coords.cy) - 34
                    const dPath = `M ${hubCenter.cx} ${hubCenter.cy} Q ${midX} ${midY} ${st.coords.cx} ${st.coords.cy}`
                    const isFocused = activeId === st.id
                    return (
                      <g key={`arc-${st.id}`} className="pointer-events-none">
                        <path
                          d={dPath}
                          fill="none"
                          stroke={isFocused ? '#22D3EE' : 'rgba(99, 102, 241, 0.38)'}
                          strokeWidth={isFocused ? 1.8 : 1.1}
                          strokeDasharray="4 4"
                        />
                        <motion.circle
                          r={isFocused ? 3.2 : 2.2}
                          fill="#22D3EE"
                          filter="url(#neonGlow)"
                          initial={{ offsetDistance: '0%', opacity: 0 }}
                          animate={{ offsetDistance: '100%', opacity: [0, 1, 1, 0] }}
                          transition={{
                            duration: 2.6 + idx * 0.25,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: idx * 0.35,
                          }}
                          style={{ offsetPath: `path("${dPath}")` }}
                        />
                      </g>
                    )
                  })}
              </svg>

              {/* Animated 3D Points / Extruded Hologram Beacons Overlay */}
              <div
                className="pointer-events-none absolute inset-0 z-20"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {stateStats.ranked.map((st, idx) => {
                  if (!st.coords) return null
                  const leftPct = (st.coords.cx / 612) * 100
                  const topPct = (st.coords.cy / 696) * 100
                  const isActive = activeId === st.id
                  const tier = getTierColor(st.enrolledCount)
                  const pillarHeight = Math.min(48, Math.max(18, Math.round(st.enrolledCount * 0.32)))

                  return (
                    <button
                      key={`pin-${st.id}`}
                      type="button"
                      onMouseEnter={() => setHoveredStateId(st.id)}
                      onMouseLeave={() => setHoveredStateId(null)}
                      onClick={() => setSelectedStateId(st.id)}
                      aria-label={`${st.name}: ${st.enrolledCount} enrolled students`}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        transformStyle: 'preserve-3d',
                      }}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                    >
                      {/* Expanding Radar Pulse Rings on Map Surface */}
                      <span
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full animate-ping"
                        style={{
                          width: isActive ? '26px' : '18px',
                          height: isActive ? '26px' : '18px',
                          backgroundColor: tier.glow,
                          opacity: 0.4,
                          animationDuration: `${2.1 + (idx % 3) * 0.45}s`,
                        }}
                      />
                      <span
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border border-white/80 shadow-md"
                        style={{ backgroundColor: tier.hex }}
                      />

                      {/* 3D Rising Extruded Pillar & Floating Hologram Orb */}
                      <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 0.22,
                        }}
                        style={{
                          transform: is3D
                            ? 'translate(-50%, -100%) rotateX(-28deg)'
                            : 'translate(-50%, -100%)',
                        }}
                        className="absolute left-1/2 bottom-0 flex flex-col items-center"
                      >
                        {/* Floating Student Count Pill (always visible for top 4 or active state) */}
                        {(isActive || idx < 4) && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: isActive ? 1.08 : 1 }}
                            className={`mb-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono-num text-[10px] font-bold shadow-xl backdrop-blur-md ${
                              isActive
                                ? 'border-cyan-300 bg-slate-950/90 text-cyan-300'
                                : 'border-white/25 bg-slate-950/75 text-white'
                            }`}
                          >
                            {st.id.toUpperCase()} • {st.enrolledCount}
                          </motion.div>
                        )}

                        {/* Glowing 3D Orb Cap */}
                        <div
                          className="h-3 w-3 rounded-full border border-white shadow-lg transition-transform group-hover:scale-125"
                          style={{
                            background: `radial-gradient(circle at 30% 30%, #ffffff, ${tier.hex})`,
                            boxShadow: `0 0 14px ${tier.glow}`,
                          }}
                        />

                        {/* Vertical Laser Beam Pillar */}
                        <div
                          className="w-[2.5px] rounded-full transition-all duration-300"
                          style={{
                            height: `${is3D ? (isActive ? pillarHeight + 10 : pillarHeight) : 14}px`,
                            background: `linear-gradient(to bottom, ${tier.hex}, rgba(255,255,255,0.1))`,
                            boxShadow: `0 0 8px ${tier.glow}`,
                          }}
                        />
                      </motion.div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Map Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 relative z-20">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#06B6D4]" />
                110+ Enrolled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366F1]" />
                70–109 Enrolled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
                Active Hub
              </span>
            </div>
            <span className="font-mono-num text-indigo-500 dark:text-cyan-400 font-semibold">
              Total: {stateStats.totalEnrolled.toLocaleString('en-IN')} Learners
            </span>
          </div>
        </div>

        {/* Right: Active State Hologram Card + Ranked State Breakdown */}
        <div className="xl:col-span-5 space-y-4">
          {/* Selected State Spotlight Card */}
          <AnimatePresence mode="wait">
            {activeState && (
              <motion.div
                key={activeState.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/12 via-cyan-500/8 to-transparent p-4.5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase text-indigo-600 dark:text-cyan-300">
                        <MapPin className="h-3 w-3" /> {activeState.id.toUpperCase()}
                      </span>
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                        {activeState.growth} YoY
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                      {activeState.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Cities: {activeState.cities.join(', ')}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono-num text-2xl font-extrabold text-indigo-600 dark:text-cyan-300">
                      {activeState.enrolledCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Enrolled Students
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <GraduationCap className="h-3 w-3 text-indigo-500" /> Top Program
                    </p>
                    <p className="mt-1 truncate font-semibold text-slate-800 dark:text-slate-100">
                      {activeState.topCourse}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Users className="h-3 w-3 text-cyan-500" /> Live Leads
                    </p>
                    <p className="mt-1 font-mono-num font-bold text-slate-800 dark:text-slate-100">
                      {activeState.liveLeads.length} tracked ({activeState.pipelineCount} active)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/admin/enrollments')}
                  className="w-full rounded-xl border border-indigo-500/30 bg-indigo-500/10 py-2 text-xs font-bold text-indigo-600 dark:text-cyan-300 hover:bg-indigo-500/20 transition-colors"
                >
                  Inspect {activeState.name} Leads in Pipeline →
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top Enrolled States Leaderboard */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Top Enrolled States
              </span>
              <span className="font-mono-num text-[11px] text-slate-400">
                Click to Focus Pin
              </span>
            </div>

            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {stateStats.ranked.map((st, idx) => {
                const share = Math.round((st.enrolledCount / Math.max(stateStats.totalEnrolled, 1)) * 100)
                const isSelected = activeId === st.id
                const tier = getTierColor(st.enrolledCount)

                return (
                  <button
                    key={`rank-${st.id}`}
                    type="button"
                    onMouseEnter={() => setHoveredStateId(st.id)}
                    onMouseLeave={() => setHoveredStateId(null)}
                    onClick={() => setSelectedStateId(st.id)}
                    className={`w-full rounded-xl p-2.5 text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-500/15 border border-indigo-500/35'
                        : 'border border-transparent hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 truncate">
                        <span className="font-mono-num text-[10px] text-slate-400 w-4">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: tier.hex }}
                        />
                        <span className="truncate">{st.name}</span>
                      </span>
                      <span className="font-mono-num shrink-0 font-bold text-slate-900 dark:text-cyan-300">
                        {st.enrolledCount}{' '}
                        <span className="text-[10px] font-normal text-slate-400">
                          ({share}%)
                        </span>
                      </span>
                    </div>

                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(share * 2.8, 10)}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.04 }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(to right, #6366F1, ${tier.hex})`,
                        }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
