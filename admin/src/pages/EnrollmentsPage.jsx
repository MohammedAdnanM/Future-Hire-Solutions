import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import {
  COUNSELORS,
  LEADS_CSV_TEMPLATE,
  LEAD_SOURCES,
  LEAD_STATUSES,
  findDuplicateLead,
  getFollowUpMeta,
  isoDayOffset,
  parseLeadsCsv,
} from '../data/seedLeads'

const STATUS_STYLE = {
  New: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  'Counseling Scheduled':
    'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  Enrolled:
    'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  Closed: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/25',
}

const FOLLOWUP_STYLE = {
  overdue: 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300',
  today: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300',
  upcoming:
    'border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
  done: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  none: 'border-slate-400/25 bg-slate-500/10 text-slate-500 dark:text-slate-400',
}

const FOLLOWUP_FILTERS = [
  { value: 'all', label: 'All follow-ups' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due today' },
  { value: 'week', label: 'Due soon (7 days)' },
  { value: 'none', label: 'Not scheduled' },
]

const QUICK_FOLLOWUPS = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: 'In 3 days', days: 3 },
  { label: 'Next week', days: 7 },
]

function formatDay(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function whatsappNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  return digits.length === 10 ? `91${digits}` : digits
}

function StatusDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
          STATUS_STYLE[value] || STATUS_STYLE.New
        }`}
      >
        <span>{value}</span>
        <ChevronDown className="h-3 w-3" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card absolute left-0 z-30 mt-1.5 w-48 rounded-xl border border-slate-200 dark:border-white/10 p-1.5 shadow-2xl"
          >
            {LEAD_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  onChange(st)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  st === value
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-cyan-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <span>{st}</span>
                {st === value && <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CounselorSelect({ value, onChange, compact = false }) {
  const unassigned = value === 'Unassigned'
  return (
    <select
      value={value}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Assign counselor"
      className={`cursor-pointer rounded-lg border outline-none transition-colors ${
        compact ? 'px-2 py-1 text-[11px]' : 'w-full px-3 py-2 text-xs'
      } ${
        unassigned
          ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
          : 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
      }`}
    >
      {COUNSELORS.map((counselor) => (
        <option
          key={counselor}
          value={counselor}
          className="bg-white text-slate-900 dark:bg-[#0D1322] dark:text-white"
        >
          {counselor}
        </option>
      ))}
    </select>
  )
}

function FollowUpBadge({ date, status }) {
  const meta = getFollowUpMeta(date, status)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${FOLLOWUP_STYLE[meta.state]}`}
    >
      <CalendarClock className="h-3 w-3" />
      {meta.label}
    </span>
  )
}

function FocusChip({ icon: Icon, tone, count, label, active, onClick }) {
  const tones = {
    rose: 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300',
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300',
    indigo:
      'border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
    slate: 'border-slate-400/25 bg-slate-500/10 text-slate-600 dark:text-slate-300',
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all hover:brightness-110 ${
        tones[tone]
      } ${active ? 'ring-2 ring-indigo-500/40' : ''}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="font-mono-num">{count}</span>
      <span>{label}</span>
    </button>
  )
}

export default function EnrollmentsPage() {
  const {
    courses,
    leads,
    updateLead,
    updateLeadStatus,
    addLead,
    assignLead,
    importLeads,
  } = useCourses()
  const { addToast } = useToast()

  const blankLeadForm = () => ({
    name: '',
    email: '',
    phone: '',
    city: '',
    courseId: courses[0]?.id || '',
    source: 'Google Form',
    counselor: 'Unassigned',
    followUpDate: '',
    notes: '',
  })

  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [counselorFilter, setCounselorFilter] = useState('all')
  const [followUpFilter, setFollowUpFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [activeLead, setActiveLead] = useState(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [counselorDraft, setCounselorDraft] = useState('Unassigned')
  const [followUpDraft, setFollowUpDraft] = useState('')
  const [newLeadOpen, setNewLeadOpen] = useState(false)
  const [newLeadForm, setNewLeadForm] = useState(blankLeadForm)
  const [importOpen, setImportOpen] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [importing, setImporting] = useState(false)

  const openLeadDrawer = (lead) => {
    setActiveLead(lead)
    setNotesDraft(lead?.notes || '')
    setCounselorDraft(lead?.counselor || 'Unassigned')
    setFollowUpDraft(lead?.followUpDate || '')
  }

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setActiveLead(null)
        setNewLeadOpen(false)
        setImportOpen(false)
      }
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [])

  const focusSummary = useMemo(() => {
    return leads.reduce(
      (acc, lead) => {
        const meta = getFollowUpMeta(lead.followUpDate, lead.status)
        if (meta.state === 'overdue') acc.overdue += 1
        if (meta.state === 'today') acc.today += 1
        if (
          meta.state === 'overdue' ||
          meta.state === 'today' ||
          (meta.state === 'upcoming' && meta.days <= 7)
        ) {
          acc.week += 1
        }
        if (
          lead.counselor === 'Unassigned' &&
          lead.status !== 'Enrolled' &&
          lead.status !== 'Closed'
        ) {
          acc.unassigned += 1
        }
        return acc
      },
      { overdue: 0, today: 0, week: 0, unassigned: 0 }
    )
  }, [leads])

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((lead) => {
      if (courseFilter !== 'all' && lead.courseId !== courseFilter) return false
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false
      if (counselorFilter !== 'all' && lead.counselor !== counselorFilter) return false

      if (followUpFilter !== 'all') {
        const meta = getFollowUpMeta(lead.followUpDate, lead.status)
        if (followUpFilter === 'overdue' && meta.state !== 'overdue') return false
        if (followUpFilter === 'today' && meta.state !== 'today') return false
        if (followUpFilter === 'none' && lead.followUpDate) return false
        if (followUpFilter === 'week') {
          const inWindow =
            meta.state === 'overdue' ||
            meta.state === 'today' ||
            (meta.state === 'upcoming' && meta.days <= 7)
          if (!inWindow) return false
        }
      }

      if (q) {
        const hit =
          lead.name.toLowerCase().includes(q) ||
          lead.email.toLowerCase().includes(q) ||
          lead.phone.toLowerCase().includes(q) ||
          lead.city.toLowerCase().includes(q) ||
          lead.courseName.toLowerCase().includes(q) ||
          lead.counselor.toLowerCase().includes(q) ||
          lead.id.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [leads, courseFilter, statusFilter, counselorFilter, followUpFilter, search])

  const hasActiveFilters =
    courseFilter !== 'all' ||
    statusFilter !== 'all' ||
    counselorFilter !== 'all' ||
    followUpFilter !== 'all' ||
    search.trim() !== ''

  const resetFilters = () => {
    setCourseFilter('all')
    setStatusFilter('all')
    setCounselorFilter('all')
    setFollowUpFilter('all')
    setSearch('')
  }

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'City',
      'Course',
      'Status',
      'Source',
      'Counselor',
      'Follow Up Date',
      'Created At',
      'Notes',
    ]
    const rows = filteredLeads.map((lead) => [
      lead.id,
      lead.name,
      lead.email,
      lead.phone,
      lead.city,
      lead.courseName,
      lead.status,
      lead.source,
      lead.counselor,
      lead.followUpDate,
      lead.createdAt,
      lead.notes,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `future-hire-enrollments-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    addToast({
      title: 'CSV Exported',
      description: `Downloaded ${filteredLeads.length} enrollment records.`,
      type: 'success',
    })
  }

  const handleSaveDrawer = () => {
    if (!activeLead) return
    const patch = {
      notes: notesDraft,
      counselor: counselorDraft,
      followUpDate: followUpDraft,
    }
    updateLead(activeLead.id, patch)
    setActiveLead((prev) => (prev ? { ...prev, ...patch } : null))
    addToast({
      title: 'Lead updated',
      description: `Saved assignment, follow-up, and notes for ${activeLead.name}.`,
      type: 'success',
    })
  }

  const handleAssign = (lead, counselor) => {
    assignLead(lead.id, counselor)
    if (activeLead?.id === lead.id) {
      setActiveLead((prev) => (prev ? { ...prev, counselor } : null))
    }
    addToast({
      title: counselor === 'Unassigned' ? 'Lead unassigned' : 'Counselor assigned',
      description: `${lead.name} → ${counselor}.`,
      type: 'info',
    })
  }

  const handleStatusChange = (lead, status) => {
    updateLeadStatus(lead.id, status)
    if (activeLead?.id === lead.id) {
      setActiveLead((prev) => (prev ? { ...prev, status } : null))
    }
    addToast({
      title: 'Status updated',
      description: `${lead.name} marked as "${status}".`,
      type: 'info',
    })
  }

  const handleCreateLead = (e) => {
    e.preventDefault()
    if (!newLeadForm.name.trim() || !newLeadForm.email.trim()) return

    const duplicate = findDuplicateLead(leads, {
      email: newLeadForm.email,
      phone: newLeadForm.phone,
    })
    if (duplicate) {
      addToast({
        title: 'Possible duplicate',
        description: `A lead with this email or phone already exists (${duplicate.id} · ${duplicate.name}).`,
        type: 'warning',
      })
      return
    }

    const selectedCourse =
      courses.find((c) => c.id === newLeadForm.courseId) || courses[0]
    addLead({
      ...newLeadForm,
      courseId: selectedCourse?.id || newLeadForm.courseId,
      courseName: selectedCourse?.title || 'Program',
    })
    setNewLeadOpen(false)
    setNewLeadForm(blankLeadForm())
    addToast({
      title: 'New inquiry added',
      description: 'Student lead added to the enrollment pipeline.',
      type: 'success',
    })
  }

  const openImportModal = () => {
    setImportResult(null)
    setImportOpen(true)
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob([LEADS_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'future-hire-leads-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setImporting(true)
    try {
      const text = await file.text()
      const { leads: parsedLeads, errors } = parseLeadsCsv(text)
      const { added, skipped } = parsedLeads.length
        ? importLeads(parsedLeads)
        : { added: [], skipped: [] }

      setImportResult({ fileName: file.name, added, skipped, errors })
      addToast({
        title: added.length ? 'CSV imported' : 'Nothing imported',
        description: `${added.length} added${
          skipped.length ? `, ${skipped.length} duplicate${skipped.length === 1 ? '' : 's'} skipped` : ''
        }${errors.length ? `, ${errors.length} row error${errors.length === 1 ? '' : 's'}` : ''}.`,
        type: added.length ? 'success' : 'warning',
      })
    } catch {
      setImportResult({
        fileName: file.name,
        added: [],
        skipped: [],
        errors: ['Could not read that file. Please try a valid CSV export.'],
      })
    } finally {
      setImporting(false)
    }
  }

  const contactPhone = String(activeLead?.phone || '').replace(/[^\d+]/g, '')
  const contactWhatsApp = whatsappNumber(activeLead?.phone)
  const activeFollowUp = getFollowUpMeta(followUpDraft, activeLead?.status)
  const contactActionClass =
    'inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-colors'
  const contactDisabledClass = `${contactActionClass} cursor-not-allowed border-slate-200 bg-slate-500/5 text-slate-400 opacity-60 dark:border-white/10`

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Enrollments & Student Leads ({filteredLeads.length})
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Assign counselors, schedule follow-ups, and keep every inquiry moving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openImportModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/40"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setNewLeadOpen(true)}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Inquiry
          </motion.button>
        </div>
      </div>

      {/* Workflow focus */}
      <div className="glass-card flex flex-wrap items-center gap-2 rounded-2xl p-3">
        <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Workflow
        </span>
        <FocusChip
          icon={AlertTriangle}
          tone="rose"
          count={focusSummary.overdue}
          label="overdue"
          active={followUpFilter === 'overdue'}
          onClick={() =>
            setFollowUpFilter((prev) => (prev === 'overdue' ? 'all' : 'overdue'))
          }
        />
        <FocusChip
          icon={CalendarClock}
          tone="amber"
          count={focusSummary.today}
          label="due today"
          active={followUpFilter === 'today'}
          onClick={() => setFollowUpFilter((prev) => (prev === 'today' ? 'all' : 'today'))}
        />
        <FocusChip
          icon={CalendarClock}
          tone="indigo"
          count={focusSummary.week}
          label="due soon"
          active={followUpFilter === 'week'}
          onClick={() => setFollowUpFilter((prev) => (prev === 'week' ? 'all' : 'week'))}
        />
        <FocusChip
          icon={Users}
          tone="slate"
          count={focusSummary.unassigned}
          label="unassigned"
          active={counselorFilter === 'Unassigned'}
          onClick={() =>
            setCounselorFilter((prev) =>
              prev === 'Unassigned' ? 'all' : 'Unassigned'
            )
          }
        />
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-500 dark:text-slate-400"
          >
            <RotateCcw className="h-3 w-3" />
            Reset filters
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, counselor, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
          />
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          aria-label="Filter leads by course"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter leads by status"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Statuses</option>
          {LEAD_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={counselorFilter}
          onChange={(e) => setCounselorFilter(e.target.value)}
          aria-label="Filter leads by counselor"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Counselors</option>
          {COUNSELORS.map((counselor) => (
            <option key={counselor} value={counselor}>
              {counselor}
            </option>
          ))}
        </select>

        <select
          value={followUpFilter}
          onChange={(e) => setFollowUpFilter(e.target.value)}
          aria-label="Filter leads by follow-up"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
        >
          {FOLLOWUP_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Lead ID</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Counselor</th>
                <th className="px-4 py-3 font-semibold">Follow-up</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
              {filteredLeads.map((lead) => {
                const followUp = getFollowUpMeta(lead.followUpDate, lead.status)
                return (
                  <tr
                    key={lead.id}
                    onClick={() => openLeadDrawer(lead)}
                    className={`cursor-pointer transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.03] ${
                      followUp.state === 'overdue' ? 'bg-rose-500/[0.035]' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5 font-mono-num text-[11px] font-semibold text-indigo-500 dark:text-cyan-400">
                      {lead.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{lead.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {lead.email || 'No email'} • {lead.city || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                      {lead.courseName}
                    </td>
                    <td className="px-4 py-3.5">
                      <CounselorSelect
                        compact
                        value={lead.counselor}
                        onChange={(counselor) => handleAssign(lead, counselor)}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <FollowUpBadge date={lead.followUpDate} status={lead.status} />
                        {lead.followUpDate && (
                          <span className="text-[10px] font-medium text-slate-400">
                            {formatDay(lead.followUpDate)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusDropdown
                        value={lead.status}
                        onChange={(newStatus) => handleStatusChange(lead, newStatus)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          openLeadDrawer(lead)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-500/40 dark:border-white/10 dark:text-slate-200"
                      >
                        <FileText className="h-3 w-3 text-indigo-500" />
                        Open
                      </button>
                    </td>
                  </tr>
                )
              })}

              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-500/10 text-slate-400">
                      <Search className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                      No leads match these filters
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Try a different search, or reset the workflow filters.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filteredLeads.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
            <span>
              Showing {filteredLeads.length} of {leads.length} leads
            </span>
            <span>
              {focusSummary.week} follow-up{focusSummary.week === 1 ? '' : 's'} due soon
            </span>
          </div>
        )}
      </div>

      {/* Lead Slide-Over Drawer */}
      <AnimatePresence>
        {activeLead && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveLead(null)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0D1322]"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
                <div className="min-w-0">
                  <p className="font-mono-num text-[11px] text-cyan-500">{activeLead.id}</p>
                  <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                    {activeLead.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLead(null)}
                  aria-label="Close lead details"
                  className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
                <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  {activeLead.email ? (
                    <a
                      href={`mailto:${activeLead.email}`}
                      className="flex items-center gap-2 text-slate-700 transition-colors hover:text-indigo-500 dark:text-slate-200"
                    >
                      <Mail className="h-3.5 w-3.5 text-indigo-500" />
                      <span className="truncate">{activeLead.email}</span>
                    </a>
                  ) : (
                    <p className="flex items-center gap-2 text-slate-400">
                      <Mail className="h-3.5 w-3.5" />
                      No email on file
                    </p>
                  )}
                  {activeLead.phone ? (
                    <a
                      href={`tel:${contactPhone}`}
                      className="flex items-center gap-2 font-mono-num text-slate-700 transition-colors hover:text-indigo-500 dark:text-slate-200"
                    >
                      <Phone className="h-3.5 w-3.5 text-cyan-500" />
                      {activeLead.phone}
                    </a>
                  ) : (
                    <p className="flex items-center gap-2 text-slate-400">
                      <Phone className="h-3.5 w-3.5" />
                      No phone on file
                    </p>
                  )}
                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                    {activeLead.city || 'City not provided'}
                  </p>
                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <UserCheck className="h-3.5 w-3.5 text-amber-500" />
                    {counselorDraft}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {activeLead.email ? (
                    <a
                      href={`mailto:${activeLead.email}`}
                      className={`${contactActionClass} border-indigo-500/25 bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-300`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                  ) : (
                    <span className={contactDisabledClass}>
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </span>
                  )}

                  {contactPhone ? (
                    <a
                      href={`tel:${contactPhone}`}
                      className={`${contactActionClass} border-cyan-500/25 bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20 dark:text-cyan-300`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  ) : (
                    <span className={contactDisabledClass}>
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </span>
                  )}

                  {contactWhatsApp ? (
                    <a
                      href={`https://wa.me/${contactWhatsApp}?text=${encodeURIComponent(
                        `Hi ${activeLead.name}, following up on your Future Hire Solution inquiry about ${activeLead.courseName}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`${contactActionClass} border-emerald-500/25 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-300`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  ) : (
                    <span className={contactDisabledClass}>
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Selected Course Track
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {activeLead.courseName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Source: {activeLead.source} · Added {formatDay(activeLead.createdAt?.slice(0, 10))}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Pipeline Status
                    </label>
                    <StatusDropdown
                      value={activeLead.status}
                      onChange={(st) => handleStatusChange(activeLead, st)}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Counselor
                    </label>
                    <CounselorSelect
                      value={counselorDraft}
                      onChange={setCounselorDraft}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-follow-up"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    Next Follow-up
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="lead-follow-up"
                      type="date"
                      value={followUpDraft}
                      onChange={(e) => setFollowUpDraft(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
                    />
                    <FollowUpBadge date={followUpDraft} status={activeLead.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_FOLLOWUPS.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFollowUpDraft(isoDayOffset(option.days))}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 transition-colors hover:border-indigo-500/40 hover:text-indigo-500 dark:border-white/10 dark:text-slate-300"
                      >
                        {option.label}
                      </button>
                    ))}
                    {followUpDraft && (
                      <button
                        type="button"
                        onClick={() => setFollowUpDraft('')}
                        className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[10px] font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {activeFollowUp.state === 'overdue' && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-rose-500">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      This follow-up is overdue — reach out today.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Counseling & Follow-up Notes
                  </label>
                  <textarea
                    rows={5}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Log call outcomes, objections, and next steps..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-slate-200 p-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveLead(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300"
                >
                  Close
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={handleSaveDrawer}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
                >
                  Save Changes
                </motion.button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* New Lead Modal */}
      <AnimatePresence>
        {newLeadOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNewLeadOpen(false)}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleCreateLead}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="glass-card relative z-10 max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 p-6 shadow-2xl dark:border-white/10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Add Student Inquiry
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Duplicate emails and phone numbers are flagged automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNewLeadOpen(false)}
                  aria-label="Close add inquiry"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                required
                placeholder="Student Full Name"
                value={newLeadForm.name}
                onChange={(e) => setNewLeadForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={newLeadForm.email}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
                <input
                  placeholder="Phone (+91 ...)"
                  value={newLeadForm.phone}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="City"
                  value={newLeadForm.city}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, city: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
                <select
                  value={newLeadForm.courseId}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, courseId: e.target.value }))}
                  aria-label="Course"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newLeadForm.source}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, source: e.target.value }))}
                  aria-label="Lead source"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                >
                  {LEAD_SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
                <select
                  value={newLeadForm.counselor}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, counselor: e.target.value }))}
                  aria-label="Counselor"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                >
                  {COUNSELORS.map((counselor) => (
                    <option key={counselor} value={counselor}>
                      {counselor}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  First Follow-up
                </label>
                <input
                  type="date"
                  value={newLeadForm.followUpDate}
                  onChange={(e) =>
                    setNewLeadForm((f) => ({ ...f, followUpDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Initial inquiry notes..."
                value={newLeadForm.notes}
                onChange={(e) => setNewLeadForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewLeadOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Create Lead
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* CSV Import Modal */}
      <AnimatePresence>
        {importOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setImportOpen(false)}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="glass-card relative z-10 max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 p-6 shadow-2xl dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Import Leads from CSV
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Rows matching an existing email or phone are skipped automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  aria-label="Close CSV import"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!importResult ? (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      Supported columns
                    </p>
                    <p className="mt-1">
                      Name, Email, Phone, City, Course, Status, Source, Counselor,
                      FollowUpDate, CreatedAt, Notes
                    </p>
                    <p className="mt-1.5 text-slate-500 dark:text-slate-400">
                      Only Name or Email is required. Dates accept YYYY-MM-DD or
                      DD/MM/YYYY.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-500/40 bg-indigo-500/5 px-4 py-6 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-500/10 dark:text-indigo-300">
                      <Upload className={`h-4 w-4 ${importing ? 'animate-pulse' : ''}`} />
                      {importing ? 'Importing...' : 'Choose CSV file'}
                      <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={handleImportFile}
                        disabled={importing}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-500/40 dark:border-white/10 dark:text-slate-200 sm:w-44"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download template
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold">
                        {importResult.added.length} lead
                        {importResult.added.length === 1 ? '' : 's'} added
                      </p>
                      <p className="text-[11px] text-emerald-600/80 dark:text-emerald-300/80">
                        {importResult.fileName}
                      </p>
                    </div>
                  </div>

                  {importResult.skipped.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                        Skipped duplicates ({importResult.skipped.length})
                      </p>
                      <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5">
                        {importResult.skipped.map((item, index) => (
                          <p
                            key={`${item.lead.email}-${index}`}
                            className="text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {item.lead.name}
                            </span>{' '}
                            — {item.reason}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {importResult.errors.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                        Row errors ({importResult.errors.length})
                      </p>
                      <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-rose-500/20 bg-rose-500/5 p-2.5">
                        {importResult.errors.map((error, index) => (
                          <p
                            key={`${error}-${index}`}
                            className="text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            {error}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setImportResult(null)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-white/10"
                    >
                      Import another
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportOpen(false)}
                      className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Done
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
