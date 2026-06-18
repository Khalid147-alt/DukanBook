import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { todayStr, fmtPKR } from '../../utils/format'
import { COMPANY_OPTIONS } from '../../utils/labels'
import { retailerPending } from '../../utils/calculations'
import type { TelecomCompany, PaymentStatus } from '../../store/types'

const PAYMENT_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
]

export function DistributionModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const retailers = useAppStore((s) => s.retailers)
  const distributions = useAppStore((s) => s.loadDistributions)
  const simSales = useAppStore((s) => s.simSales)
  const addDist = useAppStore((s) => s.addLoadDistribution)

  const [retailerId, setRetailerId] = useState('')
  const [company, setCompany] = useState<TelecomCompany>('jazz')
  const [loadAmount, setLoadAmount] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [date, setDate] = useState(todayStr())
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending')
  const [notes, setNotes] = useState('')

  const loadNum = parseFloat(loadAmount) || 0
  const costNum = parseFloat(costPrice) || 0
  const margin = loadNum - costNum

  const retailer = retailers.find((r) => r.id === retailerId)

  // Credit warning
  const currentPending = retailer
    ? retailerPending(retailer.id, distributions, simSales)
    : 0
  const wouldExceed =
    retailer &&
    retailer.creditLimit > 0 &&
    currentPending + loadNum > retailer.creditLimit

  const retailerOptions = [
    { value: '', label: 'Select retailer…' },
    ...retailers.map((r) => ({ value: r.id, label: r.shopName })),
  ]

  const reset = () => {
    setRetailerId('')
    setCompany('jazz')
    setLoadAmount('')
    setCostPrice('')
    setDate(todayStr())
    setPaymentStatus('pending')
    setNotes('')
  }

  const handleSave = () => {
    if (!retailer || !loadNum) return
    addDist({
      retailerId: retailer.id,
      retailerName: retailer.shopName,
      company,
      loadAmount: loadNum,
      costPrice: costNum,
      margin,
      date,
      paymentStatus,
      amountReceived: paymentStatus === 'paid' ? loadNum : 0,
      notes: notes.trim(),
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Distribute Load"
      footer={
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={!retailer || !loadNum}
        >
          Save Distribution
        </Button>
      }
    >
      <div className="space-y-4">
        {retailers.length === 0 && (
          <div className="rounded-xl border border-warn/30 bg-amber-950/40 p-3 text-sm text-warn">
            Add a retailer first (Retailers tab) before distributing load.
          </div>
        )}

        <Select
          label="Retailer"
          options={retailerOptions}
          value={retailerId}
          onChange={(e) => setRetailerId(e.target.value)}
        />
        <Select
          label="Company"
          options={COMPANY_OPTIONS}
          value={company}
          onChange={(e) => setCompany(e.target.value as TelecomCompany)}
        />
        <Input
          label="Load Amount given (face value, PKR)"
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={loadAmount}
          onChange={(e) => setLoadAmount(e.target.value)}
        />
        <Input
          label="Your Cost Price (PKR, optional)"
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={costPrice}
          onChange={(e) => setCostPrice(e.target.value)}
        />

        <div className="rounded-xl border border-bg-tertiary bg-bg-primary p-3">
          <span className="text-sm text-slate-400">Your Margin</span>
          <div
            className={`text-xl font-bold ${margin >= 0 ? 'text-success' : 'text-danger'}`}
          >
            {fmtPKR(margin)}
          </div>
        </div>

        {wouldExceed && (
          <div className="flex items-start gap-2 rounded-xl border border-warn/40 bg-amber-950/40 p-3 text-sm text-warn">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>
              This retailer has {fmtPKR(currentPending)} pending. Credit limit is{' '}
              {fmtPKR(retailer!.creditLimit)}. This distribution exceeds it.
            </span>
          </div>
        )}

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <Select
          label="Payment Status"
          options={PAYMENT_OPTIONS}
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
        />
        <Textarea
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </Modal>
  )
}
