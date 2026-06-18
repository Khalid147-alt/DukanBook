// Format PKR amount
export function fmtPKR(amount: number): string {
  return '₨' + Math.round(amount || 0).toLocaleString('en-PK')
}

// Format date for display
export function fmtDate(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Format full date (e.g. "Tuesday, 17 June 2026")
export function fmtFullDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-PK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Format relative (Today, Yesterday, or date)
export function fmtRelativeDate(dateStr: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (dateStr === today) return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return fmtDate(dateStr)
}

// Today's date string
export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

// Current time HH:MM
export function nowTime(): string {
  return new Date().toTimeString().slice(0, 5)
}

// Check if date is in range
export function inRange(date: string, from: string, to: string): boolean {
  return (!from || date >= from) && (!to || date <= to)
}

// Add days to a YYYY-MM-DD date string
export function addDaysStr(dateStr: string, days: number): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
