import { Trash2 } from 'lucide-react'
import type { WalletTransaction } from '../../store/types'
import { fmtPKR, fmtRelativeDate } from '../../utils/format'
import { Badge } from '../ui/Badge'

const typeLabels: Record<string, string> = {
  withdraw: 'Withdrawal',
  send: 'Money Send',
  deposit: 'Deposit',
  bill: 'Bill Payment',
  other: 'Other',
}

export function TransactionItem({
  tx,
  onDelete,
}: {
  tx: WalletTransaction
  onDelete: (id: string) => void
}) {
  const isJazz = tx.wallet === 'jazzcash'
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-bg-tertiary bg-bg-secondary p-3.5">
      <span
        className={`h-3 w-3 shrink-0 rounded-full ${isJazz ? 'bg-jazz' : 'bg-easy'}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-slate-100">
            {tx.mobile || 'No number'}
          </span>
          {tx.customerName && (
            <span className="truncate text-sm text-slate-400">
              {tx.customerName}
            </span>
          )}
        </div>
        <div className="mt-0.5 text-xs text-slate-500">
          {typeLabels[tx.type]} · {isJazz ? 'JazzCash' : 'EasyPaisa'} ·{' '}
          {fmtRelativeDate(tx.date)} {tx.time}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="font-bold text-slate-100">{fmtPKR(tx.amount)}</span>
        {tx.commission > 0 && (
          <Badge tone="success">+{fmtPKR(tx.commission)}</Badge>
        )}
      </div>
      <button
        onClick={() => onDelete(tx.id)}
        className="rounded-lg p-2 text-slate-500 hover:bg-bg-tertiary hover:text-danger"
        aria-label="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}
