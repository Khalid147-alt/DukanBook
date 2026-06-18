import { useMemo, useState } from 'react'
import {
  Plus,
  AudioLines,
  Phone,
  Pencil,
  Trash2,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { SoundRentalModal } from '../components/modals/SoundRentalModal'
import { useAppStore } from '../store/useAppStore'
import { fmtPKR, fmtRelativeDate } from '../utils/format'
import { soundInvoicedTotal, soundPendingTotal } from '../utils/calculations'
import { EVENT_EMOJI, EVENT_LABELS, paymentTone, PAYMENT_LABELS } from '../utils/labels'
import type { SoundRental as SoundRentalType } from '../store/types'

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Rentals' },
  { value: 'active', label: 'Active (Out)' },
  { value: 'returned', label: 'Returned' },
  { value: 'pending', label: 'Pending Payment' },
]

export function SoundRental() {
  const rentals = useAppStore((s) => s.soundRentals)
  const updateRental = useAppStore((s) => s.updateSoundRental)
  const deleteRental = useAppStore((s) => s.deleteSoundRental)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SoundRentalType | null>(null)
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    return rentals.filter((r) => {
      if (filter === 'active') return r.returnStatus === 'out'
      if (filter === 'returned') return r.returnStatus === 'returned'
      if (filter === 'pending') return r.paymentStatus !== 'paid'
      return true
    })
  }, [rentals, filter])

  const invoiced = soundInvoicedTotal(rentals)
  const pending = soundPendingTotal(rentals)

  const openNew = () => {
    setEditing(null)
    setModalOpen(true)
  }
  const openEdit = (r: SoundRentalType) => {
    setEditing(r)
    setModalOpen(true)
  }

  const markPaid = (r: SoundRentalType) => {
    updateRental(r.id, {
      paymentStatus: 'paid',
      balanceDue: 0,
      advancePaid: r.totalCharge,
    })
  }
  const markReturned = (r: SoundRentalType) => {
    updateRental(r.id, { returnStatus: 'returned' })
  }
  const handleDelete = (id: string) => {
    if (window.confirm('Delete this rental?')) deleteRental(id)
  }

  return (
    <div>
      <PageHeader
        title="Sound Rental"
        subtitle="Echo system daily rental"
        accent="sound"
        right={
          <Button size="sm" onClick={openNew}>
            <Plus size={18} /> New
          </Button>
        }
      />

      {/* Stats */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-bg-tertiary border-t-[3px] border-t-sound bg-bg-secondary p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            Total Invoiced
          </div>
          <div className="mt-1 text-xl font-bold text-slate-100">
            {fmtPKR(invoiced)}
          </div>
        </div>
        <div className="rounded-2xl border border-bg-tertiary border-t-[3px] border-t-warn bg-bg-secondary p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            Total Pending
          </div>
          <div className="mt-1 text-xl font-bold text-warn">
            {fmtPKR(pending)}
          </div>
        </div>
      </div>

      <Select
        options={FILTER_OPTIONS}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="mb-4"
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={AudioLines}
          title="No rentals yet"
          message="Record your first sound system rental for a wedding or event."
          action={
            <Button onClick={openNew}>
              <Plus size={18} /> New Rental
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{EVENT_EMOJI[r.eventType]}</span>
                    <span className="truncate font-bold text-slate-100">
                      {r.customerName}
                    </span>
                  </div>
                  {r.mobile && (
                    <a
                      href={`tel:${r.mobile}`}
                      className="mt-0.5 inline-flex items-center gap-1 text-xs text-telecom"
                    >
                      <Phone size={12} /> {r.mobile}
                    </a>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-100">
                    {fmtPKR(r.totalCharge)}
                  </div>
                  {r.balanceDue > 0 && (
                    <div className="text-xs font-semibold text-warn">
                      Due {fmtPKR(r.balanceDue)}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-2 text-xs text-slate-400">
                {EVENT_LABELS[r.eventType]} · {fmtRelativeDate(r.rentalDate)} ·{' '}
                {r.days} day{r.days > 1 ? 's' : ''}
              </div>
              {r.equipmentList && (
                <div className="mt-1 truncate text-xs text-slate-500">
                  📦 {r.equipmentList}
                </div>
              )}

              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone={paymentTone(r.paymentStatus)}>
                  {PAYMENT_LABELS[r.paymentStatus]}
                </Badge>
                <Badge tone={r.returnStatus === 'returned' ? 'success' : 'telecom'}>
                  {r.returnStatus === 'returned' ? 'Returned' : 'Out'}
                </Badge>
              </div>

              {/* Actions */}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-bg-tertiary pt-3">
                <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
                  <Pencil size={14} /> Edit
                </Button>
                {r.paymentStatus !== 'paid' && (
                  <Button size="sm" variant="success" onClick={() => markPaid(r)}>
                    <CheckCircle2 size={14} /> Mark Paid
                  </Button>
                )}
                {r.returnStatus !== 'returned' && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => markReturned(r)}
                  >
                    <PackageCheck size={14} /> Returned
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(r.id)}
                  className="ml-auto text-danger"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SoundRentalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
      />
    </div>
  )
}
