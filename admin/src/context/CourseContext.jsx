import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  generateCoursesDataJs,
  getSeedCoursesFromWindow,
  getSeedFormUrlFromWindow,
  normalizeCourse,
  parseCoursesDataJsText,
  parsePriceNumber,
} from '../data/coursesData'
import { SEED_LEADS, normalizeLead, generateLeadId, findDuplicateLead } from '../data/seedLeads'

const CourseContext = createContext(null)

const COURSES_STORAGE_KEY = 'fhs_admin_courses_v2'
const LEADS_STORAGE_KEY = 'fhs_admin_leads_v1'
const FORM_URL_STORAGE_KEY = 'fhs_admin_enroll_form_url_v2'

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'New Inquiry: Cyber Security & Ethical Hacking',
    detail: 'Karthik Subramanian requested syllabus & weekend batch schedule.',
    time: '8m ago',
    unread: true,
    route: '/admin/enrollments',
  },
  {
    id: 'notif-2',
    title: 'Course Sync Ready',
    detail: 'All 10 disciplines and 100 syllabus modules loaded from courses-data.js.',
    time: '42m ago',
    unread: true,
    route: '/admin/settings',
  },
  {
    id: 'notif-3',
    title: 'New Enrollment Confirmed',
    detail: 'Aarav Sharma completed enrollment in Cyber Security & Ethical Hacking.',
    time: '3h ago',
    unread: false,
    route: '/admin/enrollments',
  },
]

export function CourseProvider({ children }) {
  const [courses, setCourses] = useState(() => {
    try {
      const saved = localStorage.getItem(COURSES_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c, i) => normalizeCourse(c, i))
        }
      }
    } catch {
      // fallback to window seed
    }
    return getSeedCoursesFromWindow()
  })

  const [leads, setLeads] = useState(() => {
    try {
      const saved = localStorage.getItem(LEADS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed.map((lead, i) => normalizeLead(lead, i))
      }
    } catch {
      // fallback
    }
    return SEED_LEADS.map((lead, i) => normalizeLead(lead, i))
  })

  const [googleEnrollFormUrl, setGoogleEnrollFormUrl] = useState(() => {
    try {
      const saved = localStorage.getItem(FORM_URL_STORAGE_KEY)
      if (saved) return saved
    } catch {
      // ignore
    }
    return getSeedFormUrlFromWindow()
  })

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)

  // Persist to localStorage and keep window.COURSES_DATA & window.GOOGLE_ENROLL_FORM_URL synchronized
  useEffect(() => {
    try {
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses))
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.COURSES_DATA = courses
    }
  }, [courses])

  useEffect(() => {
    try {
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads))
    } catch {
      // ignore
    }
  }, [leads])

  useEffect(() => {
    try {
      localStorage.setItem(FORM_URL_STORAGE_KEY, googleEnrollFormUrl)
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.GOOGLE_ENROLL_FORM_URL = googleEnrollFormUrl
    }
  }, [googleEnrollFormUrl])

  // Course CRUD
  const addCourse = (courseInput) => {
    const normalized = normalizeCourse(courseInput, courses.length)
    setCourses((prev) => [normalized, ...prev])
    return normalized
  }

  const updateCourse = (courseId, updatedInput) => {
    const normalized = normalizeCourse(updatedInput)
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? normalized : c))
    )
    return normalized
  }

  const deleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId))
  }

  // Lead CRUD
  const updateLead = (leadId, patch) => {
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? normalizeLead({ ...lead, ...patch }) : lead
      )
    )
  }

  const updateLeadStatus = (leadId, status) => {
    updateLead(leadId, { status })
  }

  const updateLeadNotes = (leadId, notes) => {
    updateLead(leadId, { notes })
  }

  const assignLead = (leadId, counselor) => {
    updateLead(leadId, { counselor })
  }

  const setLeadFollowUp = (leadId, followUpDate) => {
    updateLead(leadId, { followUpDate })
  }

  const addLead = (newLead) => {
    const leadObj = normalizeLead({
      createdAt: new Date().toISOString(),
      status: 'New',
      counselor: 'Unassigned',
      followUpDate: '',
      ...newLead,
      id: generateLeadId(leads),
    })
    setLeads((prev) => [leadObj, ...prev])
    return leadObj
  }

  /**
   * Bulk import leads, skipping rows that duplicate an existing email/phone.
   * Returns { added, skipped } where skipped items include a reason.
   */
  const importLeads = (rawLeads = []) => {
    const added = []
    const skipped = []
    const seen = [...leads]

    rawLeads.forEach((raw, index) => {
      const candidate = normalizeLead(raw, index)
      const duplicate = findDuplicateLead(seen, candidate)

      if (duplicate) {
        skipped.push({
          lead: candidate,
          reason: `Duplicate of ${duplicate.id} (${duplicate.name})`,
        })
        return
      }

      const withId = normalizeLead({ ...candidate, id: generateLeadId(seen) })
      seen.unshift(withId)
      added.push(withId)
    })

    if (added.length > 0) {
      setLeads((prev) => [...added, ...prev])
    }

    return { added, skipped }
  }

  // Sync / Export / Import / Reset
  const buildExportScript = () => generateCoursesDataJs(courses, googleEnrollFormUrl)

  const downloadCoursesDataJs = () => {
    const content = buildExportScript()
    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'courses-data.js'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const importCoursesDataJs = (fileText) => {
    const parsed = parseCoursesDataJsText(fileText)
    setCourses(parsed.courses)
    if (parsed.formUrl) {
      setGoogleEnrollFormUrl(parsed.formUrl)
    }
    return parsed
  }

  const resetToOriginalCourses = () => {
    localStorage.removeItem(COURSES_STORAGE_KEY)
    localStorage.removeItem(FORM_URL_STORAGE_KEY)
    // Re-read original window seed or reload fallback via fetch if modified
    const seed = getSeedCoursesFromWindow()
    if (seed.length > 0) {
      // Fetch fresh /courses-data.js so edits on window don't mask original file
      return fetch('courses-data.js?t=' + Date.now())
        .then((res) => res.text())
        .then((text) => {
          const parsed = parseCoursesDataJsText(text)
          setCourses(parsed.courses)
          if (parsed.formUrl) setGoogleEnrollFormUrl(parsed.formUrl)
          return parsed.courses
        })
        .catch(() => {
          setCourses(seed)
          return seed
        })
    }
    return Promise.resolve([])
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  // Computed Metrics
  const stats = useMemo(() => {
    const totalCourses = courses.length
    const totalModules = courses.reduce((acc, c) => acc + (c.modules?.length || 0), 0)
    const avgRating =
      totalCourses > 0
        ? (courses.reduce((acc, c) => acc + (Number(c.rating) || 0), 0) / totalCourses).toFixed(2)
        : '0.00'
    const avgPrice =
      totalCourses > 0
        ? Math.round(courses.reduce((acc, c) => acc + parsePriceNumber(c.price), 0) / totalCourses)
        : 0

    const byCategory = {
      tech: courses.filter((c) => c.category === 'tech'),
      data: courses.filter((c) => c.category === 'data'),
      business: courses.filter((c) => c.category === 'business'),
    }

    const totalLeads = leads.length
    const enrolledLeads = leads.filter((l) => l.status === 'Enrolled').length
    const activePipeline = leads.filter((l) => l.status !== 'Closed').length
    const conversionRate = totalLeads > 0 ? Math.round((enrolledLeads / totalLeads) * 100) : 0

    return {
      totalCourses,
      totalModules,
      avgRating,
      avgPrice,
      byCategory,
      totalLeads,
      enrolledLeads,
      activePipeline,
      conversionRate,
    }
  }, [courses, leads])

  return (
    <CourseContext.Provider
      value={{
        courses,
        leads,
        googleEnrollFormUrl,
        setGoogleEnrollFormUrl,
        notifications,
        markAllNotificationsRead,
        stats,
        addCourse,
        updateCourse,
        deleteCourse,
        updateLead,
        updateLeadStatus,
        updateLeadNotes,
        assignLead,
        setLeadFollowUp,
        addLead,
        importLeads,
        buildExportScript,
        downloadCoursesDataJs,
        importCoursesDataJs,
        resetToOriginalCourses,
      }}
    >
      {children}
    </CourseContext.Provider>
  )
}

export function useCourses() {
  const ctx = useContext(CourseContext)
  if (!ctx) throw new Error('useCourses must be used within CourseProvider')
  return ctx
}
