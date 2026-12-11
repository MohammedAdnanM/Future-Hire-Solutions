export const LEAD_STATUSES = [
  'New',
  'Counseling Scheduled',
  'Enrolled',
  'Closed',
]

export const COUNSELORS = [
  'Unassigned',
  'Priya Nair',
  'Rohan Verma',
  'Ananya Sen',
]

export const LEAD_SOURCES = [
  'Google Form',
  'Website Callback',
  'Referral',
  'LinkedIn Ads',
  'Meta Lead Ad',
  'Instagram',
  'Walk-in',
  'CSV Import',
  'Manual',
]

const pad2 = (n) => String(n).padStart(2, '0')

/** YYYY-MM-DD for a local date offset by `days`. */
export function isoDayOffset(days = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** Accept ISO, DD/MM/YYYY, or any Date-parseable value and return YYYY-MM-DD. */
export function normalizeDateInput(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw)
  if (iso) return `${iso[1]}-${pad2(iso[2])}-${pad2(iso[3])}`

  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw)
  if (dmy) return `${dmy[3]}-${pad2(dmy[2])}-${pad2(dmy[1])}`

  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return ''
  return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`
}

/**
 * Follow-up state used by badges, filters, and reminders.
 * Returns { state: 'none' | 'overdue' | 'today' | 'upcoming' | 'done', days, label }.
 */
export function getFollowUpMeta(followUpDate, status = '') {
  if (!followUpDate) {
    return { state: 'none', days: null, label: 'Not scheduled' }
  }

  const target = new Date(`${followUpDate}T00:00:00`)
  if (Number.isNaN(target.getTime())) {
    return { state: 'none', days: null, label: 'Not scheduled' }
  }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((target.getTime() - today.getTime()) / 86400000)
  const settled = status === 'Enrolled' || status === 'Closed'

  if (settled) {
    return { state: 'done', days, label: 'Completed' }
  }
  if (days < 0) {
    return { state: 'overdue', days, label: `${Math.abs(days)}d overdue` }
  }
  if (days === 0) return { state: 'today', days, label: 'Due today' }
  if (days === 1) return { state: 'upcoming', days, label: 'Due tomorrow' }
  return { state: 'upcoming', days, label: `In ${days}d` }
}

/** Unique lead id that never collides with the existing list. */
export function generateLeadId(leads = []) {
  const year = new Date().getFullYear()
  let max = 100
  leads.forEach((lead) => {
    const match = /^FHS-(\d{4})-(\d+)$/.exec(String(lead?.id || ''))
    if (match && Number(match[1]) === year) {
      max = Math.max(max, Number(match[2]))
    }
  })

  const used = new Set(leads.map((lead) => String(lead?.id || '')))
  let next = max + 1
  while (used.has(`FHS-${year}-${next}`)) next += 1
  return `FHS-${year}-${next}`
}

function leadDedupeKeys(lead = {}) {
  const keys = []
  const email = String(lead.email || '').trim().toLowerCase()
  if (email) keys.push(`email:${email}`)

  const digits = String(lead.phone || '').replace(/\D/g, '')
  if (digits.length >= 10) keys.push(`phone:${digits.slice(-10)}`)
  return keys
}

/** Find an existing lead that shares an email or the last 10 phone digits. */
export function findDuplicateLead(leads = [], candidate = {}) {
  const keys = new Set(leadDedupeKeys(candidate))
  if (keys.size === 0) return null

  return leads.find((lead) => leadDedupeKeys(lead).some((key) => keys.has(key))) || null
}

export function normalizeLead(raw = {}, index = 0) {
  const status =
    LEAD_STATUSES.find(
      (s) => s.toLowerCase() === String(raw?.status || '').trim().toLowerCase()
    ) || 'New'

  let createdAt = new Date().toISOString()
  if (raw?.createdAt) {
    const rawDate = String(raw.createdAt).trim()
    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(rawDate)) {
      const normalizedDate = normalizeDateInput(rawDate)
      createdAt = new Date(`${normalizedDate}T09:00:00`).toISOString()
    } else if (!Number.isNaN(new Date(rawDate).getTime())) {
      createdAt = rawDate
    } else {
      const normalizedDate = normalizeDateInput(rawDate)
      if (normalizedDate) {
        createdAt = new Date(`${normalizedDate}T09:00:00`).toISOString()
      }
    }
  }

  const counselor = COUNSELORS.includes(raw?.counselor)
    ? raw.counselor
    : 'Unassigned'

  return {
    id: String(raw.id || `FHS-2026-${101 + index}`),
    name: String(raw.name || 'Unnamed Lead'),
    email: String(raw.email || ''),
    phone: String(raw.phone || ''),
    city: String(raw.city || ''),
    courseId: String(raw.courseId || ''),
    courseName: String(raw.courseName || ''),
    status,
    source: String(raw.source || 'Manual'),
    createdAt,
    counselor,
    followUpDate: normalizeDateInput(raw?.followUpDate),
    notes: String(raw.notes || ''),
  }
}

/* ------------------------------- CSV import ------------------------------- */

function splitCsvRows(text) {
  const source = String(text || '').replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i]

    if (inQuotes) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (ch !== '\r') {
      field += ch
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''))
}

const HEADER_ALIASES = {
  id: ['id', 'leadid', 'inquiryid'],
  name: ['name', 'student', 'studentname', 'fullname', 'leadname'],
  email: ['email', 'emailaddress', 'mail'],
  phone: ['phone', 'mobile', 'phonenumber', 'mobilenumber', 'contact', 'contactnumber'],
  city: ['city', 'location'],
  courseId: ['courseid', 'formvalue'],
  courseName: ['course', 'coursename', 'program', 'programname'],
  status: ['status', 'pipelinestatus', 'stage'],
  source: ['source', 'leadsource', 'channel'],
  counselor: ['counselor', 'counsellor', 'owner', 'assignedto', 'advisor'],
  followUpDate: ['followupdate', 'followup', 'followupat', 'nextaction', 'nextfollowup', 'duedate'],
  createdAt: ['createdat', 'created', 'date', 'inquirydate', 'timestamp'],
  notes: ['notes', 'note', 'remarks', 'comments', 'message'],
}

/**
 * Parse a leads CSV. Requires a header row containing at least Name or Email.
 * Returns { leads, errors } where errors explain skipped rows.
 */
export function parseLeadsCsv(text) {
  const rows = splitCsvRows(text)
  if (rows.length === 0) {
    return { leads: [], errors: ['The CSV file is empty.'] }
  }

  const headerKeys = rows[0].map((cell) =>
    String(cell)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
  )

  const columnIndex = {}
  Object.entries(HEADER_ALIASES).forEach(([field, aliases]) => {
    const idx = headerKeys.findIndex((key) => aliases.includes(key))
    if (idx !== -1) columnIndex[field] = idx
  })

  if (columnIndex.name === undefined && columnIndex.email === undefined) {
    return {
      leads: [],
      errors: ['CSV needs a "Name" or "Email" column header. Download the template to see the expected format.'],
    }
  }

  const errors = []
  const leads = []

  rows.slice(1).forEach((cells, index) => {
    const rowNumber = index + 2
    const get = (field) => {
      const idx = columnIndex[field]
      return idx === undefined ? '' : String(cells[idx] ?? '').trim()
    }

    const name = get('name')
    const email = get('email')
    if (!name && !email) {
      errors.push(`Row ${rowNumber}: skipped — missing both name and email.`)
      return
    }

    leads.push({
      name: name || email.split('@')[0],
      email,
      phone: get('phone'),
      city: get('city'),
      courseId: get('courseId'),
      courseName: get('courseName'),
      status: get('status'),
      source: get('source') || 'CSV Import',
      counselor: get('counselor'),
      followUpDate: normalizeDateInput(get('followUpDate')),
      createdAt: get('createdAt'),
      notes: get('notes'),
    })
  })

  return { leads, errors }
}

export const LEADS_CSV_TEMPLATE = [
  'Name,Email,Phone,City,Course,Status,Source,Counselor,FollowUpDate,CreatedAt,Notes',
  'Aditi Rao,aditi.rao@example.com,+91 98765 43210,Hyderabad,Data Science & Applied AI,Counseling Scheduled,Google Form,Priya Nair,2026-12-15,2026-12-10,Requested weekend batch details',
].join('\n')

export const SEED_LEADS = [
  {
    id: 'FHS-2026-101',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@gmail.com',
    phone: '+91 98204 51209',
    city: 'Bengaluru',
    courseId: 'cyber-security',
    courseName: 'Cyber Security & Ethical Hacking',
    status: 'Enrolled',
    source: 'Google Form',
    createdAt: '2026-12-03T14:20:00Z',
    counselor: 'Priya Nair',
    notes: 'B.Tech CS graduate looking to transition from IT support into SOC L1/L2 operations. Completed orientation call and paid ₹32,999 upfront.',
  },
  {
    id: 'FHS-2026-102',
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@outlook.com',
    phone: '+91 97654 22190',
    city: 'Pune',
    courseId: 'data-science',
    courseName: 'Data Science & Applied AI',
    status: 'Counseling Scheduled',
    source: 'Website Callback',
    createdAt: '2026-12-03T16:45:00Z',
    counselor: 'Rohan Verma',
    followUpDate: isoDayOffset(-1),
    notes: '2 years experience in QA automation. Interested in Applied AI & TensorFlow track with 10-month EMI plan.',
  },
  {
    id: 'FHS-2026-103',
    name: 'Vikramaditya Rao',
    email: 'vikram.rao@proton.me',
    phone: '+91 99102 88341',
    city: 'Hyderabad',
    courseId: 'data-engineering',
    courseName: 'Data Engineering & Cloud Pipelines',
    status: 'New',
    source: 'Google Form',
    createdAt: '2026-12-04T04:10:00Z',
    counselor: 'Unassigned',
    followUpDate: isoDayOffset(0),
    notes: 'SQL & Python backend engineer seeking Spark + Kafka + Snowflake architecture skills.',
  },
  {
    id: 'FHS-2026-104',
    name: 'Meera Iyer',
    email: 'meera.iyer@yahoo.co.in',
    phone: '+91 98401 77623',
    city: 'Chennai',
    courseId: 'data-analytics',
    courseName: 'Data Analytics & BI Mastery',
    status: 'Enrolled',
    source: 'Referral',
    createdAt: '2026-12-02T11:30:00Z',
    counselor: 'Priya Nair',
    notes: 'Commerce graduate upskilling into Power BI & SQL analytics. Joined weekend batch.',
  },
  {
    id: 'FHS-2026-105',
    name: 'Kabir Malhotra',
    email: 'kabir.m@gmail.com',
    phone: '+91 98112 34901',
    city: 'Gurugram',
    courseId: 'web-dev',
    courseName: 'Full-Stack Web Development',
    status: 'Enrolled',
    source: 'LinkedIn Ads',
    createdAt: '2026-12-01T09:15:00Z',
    counselor: 'Ananya Sen',
    notes: 'Final-year BCA student with HTML/CSS basics. Wants React, TypeScript & Node.js placement track.',
  },
  {
    id: 'FHS-2026-106',
    name: 'Divya Deshmukh',
    email: 'divya.deshmukh@gmail.com',
    phone: '+91 95521 60982',
    city: 'Mumbai',
    courseId: 'digital-marketing',
    courseName: 'Digital Marketing & Growth AI',
    status: 'Counseling Scheduled',
    source: 'Meta Lead Ad',
    createdAt: '2026-12-03T18:00:00Z',
    counselor: 'Ananya Sen',
    followUpDate: isoDayOffset(3),
    notes: 'Running a D2C boutique brand; wants hands-on Meta Ads, GA4 attribution, and SEO automation.',
  },
  {
    id: 'FHS-2026-107',
    name: 'Siddharth Joshi',
    email: 'siddharth.j@hotmail.com',
    phone: '+91 98980 41237',
    city: 'Ahmedabad',
    courseId: 'accounting',
    courseName: 'Corporate Accounting, GST & Taxation',
    status: 'Enrolled',
    source: 'Google Form',
    createdAt: '2026-11-30T10:05:00Z',
    counselor: 'Rohan Verma',
    notes: 'B.Com fresher aiming for GST reconciliation & Tally Prime corporate accounting role.',
  },
  {
    id: 'FHS-2026-108',
    name: 'Neha Chatterjee',
    email: 'neha.chatterjee@gmail.com',
    phone: '+91 98305 11904',
    city: 'Kolkata',
    courseId: 'hr-recruitment',
    courseName: 'HR Analytics & Talent Acquisition',
    status: 'New',
    source: 'Website Callback',
    createdAt: '2026-12-04T05:25:00Z',
    counselor: 'Unassigned',
    followUpDate: isoDayOffset(-2),
    notes: 'MBA HR student wanting practical Keka/Zoho People payroll & Boolean sourcing training.',
  },
  {
    id: 'FHS-2026-109',
    name: 'Arjun Menon',
    email: 'arjun.menon@techmail.in',
    phone: '+91 97450 88219',
    city: 'Kochi',
    courseId: 'blockchain',
    courseName: 'Blockchain & Web3 Engineering',
    status: 'Counseling Scheduled',
    source: 'Google Form',
    createdAt: '2026-12-02T15:50:00Z',
    counselor: 'Rohan Verma',
    followUpDate: isoDayOffset(0),
    notes: 'JavaScript developer interested in Solidity smart contract auditing and DeFi protocols.',
  },
  {
    id: 'FHS-2026-110',
    name: 'Pooja Bhatia',
    email: 'pooja.bhatia@gmail.com',
    phone: '+91 98711 54092',
    city: 'Noida',
    courseId: 'business',
    courseName: 'Business Analysis & Product Strategy',
    status: 'Closed',
    source: 'LinkedIn Ads',
    createdAt: '2026-11-28T13:10:00Z',
    counselor: 'Priya Nair',
    notes: 'Deferred enrollment to January cohort due to current project travel schedule.',
  },
  {
    id: 'FHS-2026-111',
    name: 'Karthik Subramanian',
    email: 'karthik.s@gmail.com',
    phone: '+91 99402 63110',
    city: 'Coimbatore',
    courseId: 'cyber-security',
    courseName: 'Cyber Security & Ethical Hacking',
    status: 'New',
    source: 'Google Form',
    createdAt: '2026-12-04T06:00:00Z',
    counselor: 'Unassigned',
    followUpDate: isoDayOffset(1),
    notes: 'Network admin looking for Kali Linux, Burp Suite, and Splunk SOC certifications.',
  },
  {
    id: 'FHS-2026-112',
    name: 'Riya Bansal',
    email: 'riya.bansal@gmail.com',
    phone: '+91 98290 77431',
    city: 'Jaipur',
    courseId: 'data-science',
    courseName: 'Data Science & Applied AI',
    status: 'Enrolled',
    source: 'Referral',
    createdAt: '2026-11-29T12:40:00Z',
    counselor: 'Ananya Sen',
    notes: 'Statistics graduate enrolled in full-time Data Science & Applied AI track.',
  },
]
