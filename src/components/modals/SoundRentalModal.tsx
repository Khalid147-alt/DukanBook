import { useState, useEffect } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { todayStr, addDaysStr, fmtPKR } from '../../utils/format'
import { calcBalance } from '../../utils/calculations'
import { EVENT_OPTIONS } from '../../utils/labels'
import type {
  EventType,
  PaymentStatus,
  ReturnStatus,
  SoundRental,
} from '../../store/types'

const PAYMENT_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' },
]
const RETURN_OPTIONS = [
  { value: 'out', label: 'Out (not returned)' },
  { value: 'returned', label: 'Returned' },
]

export function SoundRentalModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing?: SoundRental | null
}) {
  const addRental = useAppStore((s) => s.addSoundRental)
  const updateRental = useAppStore((s) => s.updateSoundRental)
  const defaultRate = useAppStore((s) => s.settings.defaultSoundDailyRate)

  const [customerName, setCustomerName] = useState('')
  const [mobile, setMobile] = useState('')
  const [eventType, setEventType] = useState<EventType>('wedding')
  const [eventAddress, setEventAddress] = useState('')
  const [rentalDate, setRentalDate] = useState(todayStr())
  const [days, setDays] = useState(1)
  const [dailyRate, setDailyRate] = useState(defaultRate)
  const [totalCharge, setTotalCharge] = useState(defaultRate)
  const [totalTouched, setTotalTouched] = useState(false)
  const [advancePaid, setAdvancePaid] = useState(0)
  const [equipmentList, setEquipmentList] = useState('')
  const [returnStatus, setReturnStatus] = useState<ReturnStatus>('out')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending')
  const [notes, setNotes] = useState('')

  // Load editing values
  useEffect(() => {
    if (open && editing) {
      setCustomerName(editing.customerName)
      setMobile(editing.mobile)
      setEventType(editing.eventType)
      setEventAddress(editing.eventAddress)
      setRentalDate(editing.rentalDate)
      setDays(editing.days)
      setDailyRate(editing.dailyRate)
      setTotalCharge(editing.totalCharge)
      setTotalTouched(true)
      setAdvancePaid(editing.advancePaid)
      setEquipmentList(editing.equipmentList)
      setReturnStatus(editing.returnStatus)
      setPaymentStatus(editing.paymentStatus)
      setNotes(editing.notes)
    } else if (open && !editing) {
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])

  const computedTotal = totalTouched ? totalCharge : days * dailyRate
  const returnDate = addDaysStr(rentalDate, days)
  const balance = calcBalance(computedTotal, advancePaid)

  const reset = () => {
    setCustomerName('')
    setMobile('')
    setEventType('wedding')
    setEventAddress('')
    setRentalDate(todayStr())
    setDays(1)
    setDailyRate(defaultRate)
    setTotalCharge(defaultRate)
    setTotalTouched(false)
    setAdvancePaid(0)
    setEquipmentList('')
    setReturnStatus('out')
    setPaymentStatus('pending')
    setNotes('')
  }

  const handleSave = () => {
    if (!customerName.trim()) return
    const payload = {
      customerName: customerName.trim(),
      mobile: mobile.trim(),
      eventType,
      eventAddress: eventAddress.trim(),
      rentalDate,
      returnDate,
      days,
      dailyRate,
      totalCharge: computedTotal,
      advancePaid,
      balanceDue: balance,
      paymentStatus,
      returnStatus,
      equipmentList: equipmentList.trim(),
      notes: notes.trim(),
    }
    if (editing) {
      updateRental(editing.id, payload)
    } else {
      addRental(payload)
    }
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Rental' : 'New Sound Rental'}
      footer={
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={!customerName.trim()}
        >
          {editing ? 'Update Rental' : 'Save Rental'}
        </Button>
      }
    >
      <div className="space-y-4">
        <Input
          label="Customer Name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
        <Input
          label="Customer Mobile"
          type="tel"
          inputMode="tel"
          placeholder="03xx-xxxxxxx"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
        <Select
          label="Event Type"
          options={EVENT_OPTIONS}
          value={eventType}
          onChange={(e) => setEventType(e.target.value as EventType)}
        />
        <Input
          label="Event Address / Area"
          value={eventAddress}
          onChange={(e) => setEventAddress(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Rental Date"
            type="date"
            value={rentalDate}
            onChange={(e) => setRentalDate(e.target.value)}
          />
          <Input label="Expected Return" type="date" value={returnDate} readOnly />
        </div>

        {/* Days stepper */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-300">
            Number of Days
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDays((d) => Math.max(1, d - 1))}
              className="rounded-xl border border-bg-tertiary bg-bg-primary p-2.5 text-slate-300 hover:bg-bg-tertiary"
            >
              <Minus size={18} />
            </button>
            <input
              type="number"
              inputMode="numeric"
              value={days}
              onChange={(e) =>
                setDays(Math.max(1, parseInt(e.target.value) || 1))
              }
              className="w-full rounded-xl border border-bg-tertiary bg-bg-primary px-3 py-2.5 text-center text-slate-100 outline-none focus:border-telecom"
            />
            <button
              type="button"
              onClick={() => setDays((d) => d + 1)}
              className="rounded-xl border border-bg-tertiary bg-bg-primary p-2.5 text-slate-300 hover:bg-bg-tertiary"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Daily Rate (PKR)"
            type="number"
            inputMode="numeric"
            value={dailyRate || ''}
            onChange={(e) => {
              setDailyRate(parseFloat(e.target.value) || 0)
              setTotalTouched(false)
            }}
          />
          <Input
            label="Total Charge (PKR)"
            type="number"
            inputMode="numeric"
            value={computedTotal || ''}
            onChange={(e) => {
              setTotalTouched(true)
              setTotalCharge(parseFloat(e.target.value) || 0)
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Advance Paid (PKR)"
            type="number"
            inputMode="numeric"
            value={advancePaid || ''}
            onChange={(e) => setAdvancePaid(parseFloat(e.target.value) || 0)}
          />
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-300">
              Balance Due
            </span>
            <div className="rounded-xl border border-bg-tertiary bg-bg-primary px-3.5 py-2.5 font-bold text-warn">
              {fmtPKR(balance)}
            </div>
          </div>
        </div>

        <Textarea
          label="Equipment List"
          placeholder="2 speakers, 1 amp, 2 mics"
          value={equipmentList}
          onChange={(e) => setEquipmentList(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Return Status"
            options={RETURN_OPTIONS}
            value={returnStatus}
            onChange={(e) => setReturnStatus(e.target.value as ReturnStatus)}
          />
          <Select
            label="Payment Status"
            options={PAYMENT_OPTIONS}
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
          />
        </div>

        <Textarea
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </Modal>
  )
}
