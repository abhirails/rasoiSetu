/**
 * Format minutes into a human-readable duration string.
 * e.g. 90 → "1 hr 30 min", 45 → "45 min"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`
}

/**
 * Format a number with Indian number system commas.
 * e.g. 1234567 → "12,34,567"
 */
export function formatIndianNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num)
}

/**
 * Truncate text to a maximum length, adding an ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Convert a string to a URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Format a date to a readable string.
 */
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

/**
 * Format a relative time (e.g. "2 hours ago").
 */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffMonth = Math.floor(diffDay / 30)
  const diffYear = Math.floor(diffMonth / 12)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  if (diffHour < 24) return `${diffHour} hr ago`
  if (diffDay < 30) return `${diffDay} days ago`
  if (diffMonth < 12) return `${diffMonth} months ago`
  return `${diffYear} years ago`
}

/**
 * Get difficulty label with color class for Tailwind.
 */
export function getDifficultyConfig(difficulty: string): {
  label: string
  color: string
  bg: string
} {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    beginner: { label: 'Beginner',  color: 'text-leaf-700',    bg: 'bg-leaf-100' },
    easy:     { label: 'Easy',      color: 'text-leaf-600',    bg: 'bg-leaf-50'  },
    medium:   { label: 'Medium',    color: 'text-turmeric-700', bg: 'bg-turmeric-100' },
    hard:     { label: 'Hard',      color: 'text-spice-600',   bg: 'bg-spice-50' },
    expert:   { label: 'Expert',    color: 'text-spice-700',   bg: 'bg-spice-100' },
  }
  return map[difficulty] ?? { label: difficulty, color: 'text-gray-600', bg: 'bg-gray-100' }
}
