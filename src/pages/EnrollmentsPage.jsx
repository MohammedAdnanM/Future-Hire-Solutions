import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  UserCheck,
  X,
} from 'lucide-react'
import { useCourses } from '../context/CourseContext'
import { useToast } from '../context/ToastContext'
import { LEAD_STATUSES } from '../data/seedLeads'

const STATUS_STYLE = {
  New: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  'Counseling Scheduled':
    'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  Enrolled:
    'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  Closed: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/25',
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

export default function EnrollmentsPage() {
  const { courses, leads, updateLeadStatus, updateLeadNotes, addLead } = useCourses()
  const { addToast } = useToast()

  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [activeLead, setActiveLead] = useState(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [newLeadOpen, setNewLeadOpen] = useState(false)
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    courseId: courses[0]?.id || '',
    source: 'Google Form',
    notes: '',
  })

  useEffect(() => {
    if (activeLead) {
      setNotesDraft(activeLead.notes || '')
    }
  }, [activeLead?.id])

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setActiveLead(null)
        setNewLeadOpen(false)
      }
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [])

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((l) => {
      if (courseFilter !== 'all' && l.courseId !== courseFilter) return false
      if (statusFilter !== 'all' && l.status !== statusFilter) return false
      if (q) {
        const hit =
          l.name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.courseName.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [leads, courseFilter, statusFilter, search])

  const handleExportCsv = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'City', 'Course', 'Status', 'Source', 'Counselor', 'Created At']
    const rows = filteredLeads.map((l) => [
      l.id,
      l.name,
      l.email,
      l.phone,
      l.city,
      l.courseName,
      l.status,
      l.source,
      l.counselor,
      l.createdAt,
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

  const handleSaveNotes = () => {
    if (!activeLead) return
    updateLeadNotes(activeLead.id, notesDraft)
    setActiveLead((prev) => (prev ? { ...prev, notes: notesDraft } : null))
    addToast({
      title: 'Counselor notes updated',
      description: `Saved notes for ${activeLead.name}.`,
      type: 'success',
    })
  }

  const handleCreateLead = (e) => {
    e.preventDefault()
    if (!newLeadForm.name.trim() || !newLeadForm.email.trim()) return
    const selectedCourse = courses.find((c) => c.id === newLeadForm.courseId) || courses[0]
    addLead({
      ...newLeadForm,
      courseId: selectedCourse?.id || newLeadForm.courseId,
      courseName: selectedCourse?.formValue || selectedCourse?.title || 'Program',
    })
    setNewLeadOpen(false)
    setNewLeadForm({
      name: '',
      email: '',
      phone: '',
      city: '',
      courseId: courses[0]?.id || '',
      source: 'Google Form',
      notes: '',
    })
    addToast({
      title: 'New inquiry added',
      description: 'Student lead added to the enrollment pipeline.',
      type: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Enrollments & Student Leads ({filteredLeads.length})
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Track inquiries linked to course <code className="font-mono-num text-indigo-500 dark:text-cyan-400">formValue</code> identifiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, city, or inquiry ID..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          aria-label="Filter leads by course"
          className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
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
          className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          {LEAD_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Lead ID</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course (`formValue`)</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
              {filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => setActiveLead(lead)}
                  className="cursor-pointer hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="px-4 py-3.5 font-mono-num text-[11px] font-semibold text-indigo-500 dark:text-cyan-400">
                    {lead.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-slate-900 dark:text-white">{lead.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lead.email} • {lead.city}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                    {lead.courseName}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                    {lead.source}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusDropdown
                      value={lead.status}
                      onChange={(newStatus) => {
                        updateLeadStatus(lead.id, newStatus)
                        if (activeLead?.id === lead.id) {
                          setActiveLead((p) => (p ? { ...p, status: newStatus } : null))
                        }
                        addToast({
                          title: 'Status updated',
                          description: `${lead.name} marked as "${newStatus}".`,
                          type: 'info',
                        })
                      }}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveLead(lead)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/40"
                    >
                      <FileText className="h-3 w-3 text-indigo-500" /> View Notes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Notes Slide-Over Drawer */}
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
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-5 py-4">
                <div>
                  <p className="font-mono-num text-[11px] text-cyan-500">{activeLead.id}</p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeLead.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLead(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4 space-y-2.5">
                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <Mail className="h-3.5 w-3.5 text-indigo-500" /> {activeLead.email}
                  </p>
                  <p className="flex items-center gap-2 font-mono-num text-slate-700 dark:text-slate-200">
                    <Phone className="h-3.5 w-3.5 text-cyan-500" /> {activeLead.phone}
                  </p>
                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" /> {activeLead.city}
                  </p>
                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <UserCheck className="h-3.5 w-3.5 text-amber-500" /> Counselor: {activeLead.counselor}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                    Selected Course Track
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {activeLead.courseName}
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] mb-1.5">
                    Pipeline Status
                  </label>
                  <StatusDropdown
                    value={activeLead.status}
                    onChange={(st) => {
                      updateLeadStatus(activeLead.id, st)
                      setActiveLead((p) => (p ? { ...p, status: st } : null))
                    }}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] mb-1.5">
                    Counseling & Follow-up Notes
                  </label>
                  <textarea
                    rows={5}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/70 p-3 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-white/10 p-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveLead(null)}
                  className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Save Notes
                </button>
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
              className="glass-card relative z-10 w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Student Inquiry
                </h3>
                <button type="button" onClick={() => setNewLeadOpen(false)} className="text-slate-400">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                placeholder="Student Full Name"
                value={newLeadForm.name}
                onChange={(e) => setNewLeadForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={newLeadForm.email}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
                <input
                  placeholder="Phone (+91 ...)"
                  value={newLeadForm.phone}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="City"
                  value={newLeadForm.city}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, city: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
                <select
                  value={newLeadForm.courseId}
                  onChange={(e) => setNewLeadForm((f) => ({ ...f, courseId: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Initial inquiry notes..."
                value={newLeadForm.notes}
                onChange={(e) => setNewLeadForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewLeadOpen(false)}
                  className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold"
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
    </div>
  )
}
