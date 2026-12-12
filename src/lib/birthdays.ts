export interface Birthday {
  id: string
  name: string
  team: string
  birth_month: number
  birth_day: number
  wish_note: string
  photo_url?: string
  joined_since?: string
  created_at?: string
}

export interface MemoryNote {
  id: string
  recipient_name: string
  category: string
  message: string
  photo_url: string
  author_name: string
  is_anonymous: boolean
  created_at: string
}

export interface CelebrationItem {
  id: string
  celebration_date: string
  title: string
  description: string
  theme_color: 'sage' | 'blush' | 'cream' | string
  image_url?: string
  image_urls?: string[]
  created_at?: string
}

export const MEMORY_CATEGORIES = [
  'Little Memories',
  'Birthday Wishes',
  'Appreciation',
  'Funny Moments',
  'Team Memories',
  'Something I Want to Say',
  'Just Because',
] as const

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

export const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function getDaysInMonth(month: number): number {
  return new Date(2024, month, 0).getDate()
}

function resolveOccurrence(year: number, month: number, day: number): Date {
  const safeDay =
    month === 2 && day === 29 && !isLeapYear(year)
      ? 28
      : Math.min(day, getDaysInMonth(month))
  return new Date(year, month - 1, safeDay)
}

/**
 * Returns the number of days until the next occurrence of (month, day),
 * or 0 if it is today. Handles Feb 29 and year rollover cleanly.
 */
export function daysUntil(
  month: number,
  day: number,
  today: Date = new Date(),
): number {
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  )

  let next = resolveOccurrence(startOfToday.getFullYear(), month, day)
  if (next.getTime() < startOfToday.getTime()) {
    next = resolveOccurrence(startOfToday.getFullYear() + 1, month, day)
  }

  const diffMs = next.getTime() - startOfToday.getTime()
  return Math.round(diffMs / (1000 * 60 * 60 * 24))
}

export function sortByUpcoming(
  list: Birthday[],
  today: Date = new Date(),
): Birthday[] {
  return [...list].sort((a, b) => {
    const diff =
      daysUntil(a.birth_month, a.birth_day, today) -
      daysUntil(b.birth_month, b.birth_day, today)
    if (diff !== 0) return diff
    return a.name.localeCompare(b.name)
  })
}

const PASTEL_TILES = [
  'bg-[#d8e3d6] text-[#495747]',
  'bg-[#e8dce2] text-[#5c4a53]',
  'bg-[#f1e1d8] text-[#6b4d40]',
  'bg-[#e2e5ef] text-[#464d63]',
  'bg-[#efe7d6] text-[#63563c]',
]

export function getPastelTileClass(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return PASTEL_TILES[hash % PASTEL_TILES.length]
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
