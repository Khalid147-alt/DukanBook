import { Badge } from '../ui/Badge'
import { fmtPKR, fmtRelativeDate } from '../../utils/format'

type ModuleTone = 'sound' | 'telecom'

interface PendingAlertProps {
  name: string
  amount: number
  date: string
  moduleLabel: string
  tone: ModuleTone
}

export function PendingAlert({
  name,
  amount,
  date,
  moduleLabel,
  tone,
}: PendingAlertProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-bg-tertiary bg-bg-secondary p-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-slate-100">{name}</span>
          <Badge tone={tone}>{moduleLabel}</Badge>
        </div>
        <div className="mt-0.5 text-xs text-slate-500">
          {fmtRelativeDate(date)}
        </div>
      </div>
      <span className="shrink-0 font-bold text-warn">{fmtPKR(amount)}</span>
    </div>
  )
}
