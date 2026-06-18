import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { todayStr } from '../../utils/format'
import { COMPANY_OPTIONS } from '../../utils/labels'
import type { TelecomCompany } from '../../store/types'

export function LoadReceivedModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const addLoad = useAppStore((s) => s.addLoadReceived)

  const [company, setCompany] = useState<TelecomCompany>('jazz')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayStr())
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')

  const amountNum = parseFloat(amount) || 0

  const reset = () => {
    setCompany('jazz')
    setAmount('')
    setDate(todayStr())
    setReferenceNumber('')
    setNotes('')
  }

  const handleSave = () => {
    if (!amountNum) return
    addLoad({
      company,
      amount: amountNum,
      date,
      referenceNumber: referenceNumber.trim(),
      notes: notes.trim(),
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Received Load"
      footer={
        <Button className="w-full" onClick={handleSave} disabled={!amountNum}>
          Save Load
        </Button>
      }
    >
      <div className="space-y-4">
        <Select
          label="Company"
          options={COMPANY_OPTIONS}
          value={company}
          onChange={(e) => setCompany(e.target.value as TelecomCompany)}
        />
        <Input
          label="Amount (PKR)"
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <Input
          label="Reference Number (optional)"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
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
