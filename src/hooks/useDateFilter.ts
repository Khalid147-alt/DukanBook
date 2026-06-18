import { useState, useMemo } from 'react'
import { todayStr, addDaysStr } from '../utils/format'

export type RangePreset =
  | 'today'
  | 'week'
  | 'month'
  | 'lastMonth'
  | 'all'
  | 'custom'

export interface DateRange {
  from: string
  to: string
}

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay() // 0 Sun .. 6 Sat
  const diff = (day + 6) % 7 // days since Monday
  d.setDate(d.getDate() - diff)
  return d.toISOString().slice(0, 10)
}

function startOfMonth(): string {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

function lastMonthRange(): DateRange {
  const d = new Date()
  const from = new Date(d.getFullYear(), d.getMonth() - 1, 1)
  const to = new Date(d.getFullYear(), d.getMonth(), 0)
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

export function rangeForPreset(preset: RangePreset): DateRange {
  const today = todayStr()
  switch (preset) {
    case 'today':
      return { from: today, to: today }
    case 'week':
      return { from: startOfWeek(), to: today }
    case 'month':
      return { from: startOfMonth(), to: today }
    case 'lastMonth':
      return lastMonthRange()
    case 'all':
      return { from: '', to: '' }
    default:
      return { from: today, to: today }
  }
}

export function useDateFilter(initial: RangePreset = 'month') {
  const [preset, setPreset] = useState<RangePreset>(initial)
  const [custom, setCustom] = useState<DateRange>(() => ({
    from: addDaysStr(todayStr(), -30),
    to: todayStr(),
  }))

  const range = useMemo<DateRange>(() => {
    if (preset === 'custom') return custom
    return rangeForPreset(preset)
  }, [preset, custom])

  const setCustomRange = (r: Partial<DateRange>) => {
    setPreset('custom')
    setCustom((c) => ({ ...c, ...r }))
  }

  return { preset, setPreset, range, custom, setCustomRange }
}
