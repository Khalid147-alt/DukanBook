import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { todayStr, fmtPKR } from '../../utils/format'
import { COMPANY_OPTIONS, SIM_OPTIONS } from '../../utils/labels'
import type { TelecomCompany, SimType, PaymentStatus } from '../../store/types'

const PAYMENT_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
]
const WALKIN = '__walkin__'

export function SimSaleModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const retailers = useAppStore((s) => s.retailers)
  const addSim = useAppStore((s) => s.addSimSale)

  const [retailerId, setRetailerId] = useState(WALKIN)
  const [company, setCompany] = useState<TelecomCompany>('jazz')
  const [simType, setSimType] = useState<SimType>('prepaid')
  const [quantity, setQuantity] = useState('1')
  const [pricePerSim, setPricePerSim] = useState('')
  const [date, setDate] = useState(todayStr())
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('paid')
  const [notes, setNotes] = useState('')

  const qtyNum = parseInt(quantity) || 0
  const priceNum = parseFloat(pricePerSim) || 0
  const total = qtyNum * priceNum

  const retailerOptions = [
    { value: WALKIN, label: 'Walk-in customer' },
    ...retailers.map((r) => ({ value: r.id, label: r.shopName })),
  ]

  const reset = () => {
    setRetailerId(WALKIN)
    setCompany('jazz')
    setSimType('prepaid')
    setQuantity('1')
    setPricePerSim('')
    setDate(todayStr())
    setPaymentStatus('paid')
    setNotes('')
  }

  const handleSave = () => {
    if (!qtyNum || !priceNum) return
    const retailer = retailers.find((r) => r.id === retailerId)
    addSim({
      retailerId: retailer ? retailer.id : '',
      retailerName: retailer ? retailer.shopName : 'Walk-in customer',
      company,
      simType,
      quantity: qtyNum,
      pricePerSim: priceNum,
      totalAmount: total,
      date,
      paymentStatus,
      amountReceived: paymentStatus === 'paid' ? total : 0,
      notes: notes.trim(),
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add SIM Sale"
      footer={
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={!qtyNum || !priceNum}
        >
          Save SIM Sale
        </Button>
      }
    >
      <div className="space-y-4">
        <Select
          label="Retailer / Customer"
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
        <Select
          label="SIM Type"
          options={SIM_OPTIONS}
          value={simType}
          onChange={(e) => setSimType(e.target.value as SimType)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Quantity"
            type="number"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Input
            label="Price per SIM (PKR)"
            type="number"
            inputMode="numeric"
            placeholder="0"
            value={pricePerSim}
            onChange={(e) => setPricePerSim(e.target.value)}
          />
        </div>

        <div className="rounded-xl border border-bg-tertiary bg-bg-primary p-3">
          <span className="text-sm text-slate-400">Total Amount</span>
          <div className="text-xl font-bold text-slate-100">{fmtPKR(total)}</div>
        </div>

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
