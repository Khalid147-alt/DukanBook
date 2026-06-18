import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { suggestCommission } from '../../utils/calculations'
import { todayStr, nowTime, fmtPKR } from '../../utils/format'
import type { WalletProvider, WalletTxType } from '../../store/types'

const TYPE_OPTIONS = [
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'send', label: 'Money Send' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'bill', label: 'Bill Payment' },
  { value: 'other', label: 'Other' },
]

export function WalletTxModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const addTx = useAppStore((s) => s.addWalletTransaction)

  const [wallet, setWallet] = useState<WalletProvider>('jazzcash')
  const [type, setType] = useState<WalletTxType>('withdraw')
  const [mobile, setMobile] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [amount, setAmount] = useState('')
  const [commission, setCommission] = useState('')
  const [commissionTouched, setCommissionTouched] = useState(false)
  const [date, setDate] = useState(todayStr())
  const [time, setTime] = useState(nowTime())
  const [notes, setNotes] = useState('')

  const amountNum = parseFloat(amount) || 0
  const suggested = suggestCommission(type, amountNum)
  const commissionValue = commissionTouched ? commission : String(suggested || '')

  const reset = () => {
    setWallet('jazzcash')
    setType('withdraw')
    setMobile('')
    setCustomerName('')
    setAmount('')
    setCommission('')
    setCommissionTouched(false)
    setDate(todayStr())
    setTime(nowTime())
    setNotes('')
  }

  const handleSave = () => {
    if (!amountNum) return
    addTx({
      wallet,
      type,
      mobile: mobile.trim(),
      customerName: customerName.trim(),
      amount: amountNum,
      commission: parseFloat(commissionValue) || 0,
      date,
      time,
      notes: notes.trim(),
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Transaction"
      footer={
        <Button className="w-full" onClick={handleSave} disabled={!amountNum}>
          Save Transaction
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Wallet toggle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setWallet('jazzcash')}
            className={`rounded-xl border-2 py-3 font-bold transition-colors ${
              wallet === 'jazzcash'
                ? 'border-jazz bg-jazz-muted text-jazz'
                : 'border-bg-tertiary bg-bg-primary text-slate-400'
            }`}
          >
            JazzCash
          </button>
          <button
            onClick={() => setWallet('easypaisa')}
            className={`rounded-xl border-2 py-3 font-bold transition-colors ${
              wallet === 'easypaisa'
                ? 'border-easy bg-easy-muted text-easy'
                : 'border-bg-tertiary bg-bg-primary text-slate-400'
            }`}
          >
            EasyPaisa
          </button>
        </div>

        <Select
          label="Transaction Type"
          options={TYPE_OPTIONS}
          value={type}
          onChange={(e) => setType(e.target.value as WalletTxType)}
        />

        <Input
          label="Customer Mobile Number"
          type="tel"
          inputMode="tel"
          placeholder="03xx-xxxxxxx"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />

        <Input
          label="Customer Name (optional)"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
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
          label="Commission Earned (PKR)"
          type="number"
          inputMode="numeric"
          placeholder={suggested ? `Suggested: ${suggested}` : '0'}
          value={commissionValue}
          onChange={(e) => {
            setCommissionTouched(true)
            setCommission(e.target.value)
          }}
          hint={
            suggested > 0
              ? `Auto-suggested ${fmtPKR(suggested)} — editable`
              : undefined
          }
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            label="Time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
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
