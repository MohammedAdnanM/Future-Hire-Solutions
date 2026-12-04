import {
  BarChart3,
  Blocks,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Calculator,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
} from 'lucide-react'

export const ICON_MAP = {
  ShieldCheck,
  Blocks,
  Code2,
  BrainCircuit,
  Database,
  BarChart3,
  Briefcase,
  Megaphone,
  Users,
  Calculator,
  BookOpen,
  Cpu,
  Globe,
  Layers,
  Sparkles,
  Terminal,
  TrendingUp,
}

export const ICON_OPTIONS = Object.keys(ICON_MAP)

export const CATEGORY_META = {
  tech: {
    label: 'Technology',
    shortLabel: 'Tech',
    pillClass:
      'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/25',
    dotClass: 'bg-indigo-500',
    accentHex: '#6366F1',
  },
  data: {
    label: 'Data & AI',
    shortLabel: 'Data',
    pillClass:
      'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
    dotClass: 'bg-cyan-500',
    accentHex: '#06B6D4',
  },
  business: {
    label: 'Business & Finance',
    shortLabel: 'Business',
    pillClass:
      'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    dotClass: 'bg-emerald-500',
    accentHex: '#10B981',
  },
}

export function CourseIcon({ name, className = 'h-5 w-5' }) {
  if (name && !ICON_MAP[name] && Array.from(name).some((ch) => ch.codePointAt(0) > 127)) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center leading-none select-none ${className}`}
      >
        {name}
      </span>
    )
  }
  const Icon = ICON_MAP[name] || BookOpen
  return <Icon className={className} />
}
