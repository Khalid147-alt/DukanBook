import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  accent?: 'jazz' | 'easy' | 'sound' | 'telecom'
  right?: ReactNode
}

const accents: Record<string, string> = {
  jazz: 'text-jazz',
  easy: 'text-easy',
  sound: 'text-sound',
  telecom: 'text-telecom',
}

export function PageHeader({ title, subtitle, accent, right }: PageHeaderProps) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h1
          className={`text-2xl font-bold ${accent ? accents[accent] : 'text-slate-100'}`}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  )
}
