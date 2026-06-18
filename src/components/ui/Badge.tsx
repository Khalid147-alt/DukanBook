import type { ReactNode } from 'react'

type Tone =
  | 'jazz'
  | 'easy'
  | 'sound'
  | 'telecom'
  | 'success'
  | 'warn'
  | 'danger'
  | 'neutral'

const tones: Record<Tone, string> = {
  jazz: 'bg-jazz-muted text-jazz border-jazz-dark/40',
  easy: 'bg-easy-muted text-easy border-easy-dark/40',
  sound: 'bg-sound-muted text-sound border-sound-dark/40',
  telecom: 'bg-telecom-muted text-telecom border-telecom-dark/40',
  success: 'bg-jazz-muted text-success border-success/30',
  warn: 'bg-amber-950/60 text-warn border-warn/30',
  danger: 'bg-red-950/60 text-danger border-danger/30',
  neutral: 'bg-bg-tertiary text-slate-300 border-slate-600/40',
}

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
