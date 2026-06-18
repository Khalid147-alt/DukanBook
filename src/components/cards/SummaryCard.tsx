import type { ReactNode } from 'react'

type Accent = 'jazz' | 'easy' | 'sound' | 'telecom' | 'neutral'

const topBorders: Record<Accent, string> = {
  jazz: 'border-t-jazz',
  easy: 'border-t-easy',
  sound: 'border-t-sound',
  telecom: 'border-t-telecom',
  neutral: 'border-t-slate-600',
}

interface SummaryCardProps {
  label: string
  value: string
  sub?: string
  accent?: Accent
  icon?: ReactNode
  className?: string
}

export function SummaryCard({
  label,
  value,
  sub,
  accent = 'neutral',
  icon,
  className = '',
}: SummaryCardProps) {
  return (
    <div
      className={`rounded-2xl border border-bg-tertiary border-t-[3px] bg-bg-secondary p-4 ${topBorders[accent]} ${className}`}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </span>
        {icon && <span className="text-slate-500">{icon}</span>}
      </div>
      <div className="mt-1.5 text-xl font-bold text-slate-100">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  )
}
