import { useState, useEffect } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { COMPANY_LABELS } from '../../utils/labels'
import type { Retailer, TelecomCompany } from '../../store/types'

const ALL_COMPANIES = Object.keys(COMPANY_LABELS) as TelecomCompany[]

export function RetailerModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing?: Retailer | null
}) {
  const addRetailer = useAppStore((s) => s.addRetailer)
  const updateRetailer = useAppStore((s) => s.updateRetailer)

  const [shopName, setShopName] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [mobile, setMobile] = useState('')
  const [cnic, setCnic] = useState('')
  const [area, setArea] = useState('')
  const [companies, setCompanies] = useState<TelecomCompany[]>([])
  const [creditLimit, setCreditLimit] = useState(0)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (open && editing) {
      setShopName(editing.shopName)
      setOwnerName(editing.ownerName)
      setMobile(editing.mobile)
      setCnic(editing.cnic)
      setArea(editing.area)
      setCompanies(editing.companies)
      setCreditLimit(editing.creditLimit)
      setNotes(editing.notes)
    } else if (open && !editing) {
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing])

  const reset = () => {
    setShopName('')
    setOwnerName('')
    setMobile('')
    setCnic('')
    setArea('')
    setCompanies([])
    setCreditLimit(0)
    setNotes('')
  }

  const toggleCompany = (c: TelecomCompany) => {
    setCompanies((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    )
  }

  const handleSave = () => {
    if (!shopName.trim() || !mobile.trim()) return
    const payload = {
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      mobile: mobile.trim(),
      cnic: cnic.trim(),
      area: area.trim(),
      companies,
      creditLimit,
      notes: notes.trim(),
      isActive: true,
    }
    if (editing) updateRetailer(editing.id, payload)
    else addRetailer(payload)
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Retailer' : 'Add Retailer'}
      footer={
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={!shopName.trim() || !mobile.trim()}
        >
          {editing ? 'Update Retailer' : 'Save Retailer'}
        </Button>
      }
    >
      <div className="space-y-4">
        <Input
          label="Shop Name"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
        />
        <Input
          label="Owner Name"
          value={ownerName}
          onChange={(e) => setOwnerName(e.target.value)}
        />
        <Input
          label="Mobile"
          type="tel"
          inputMode="tel"
          placeholder="03xx-xxxxxxx"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
        <Input
          label="CNIC (optional)"
          inputMode="numeric"
          placeholder="xxxxx-xxxxxxx-x"
          value={cnic}
          onChange={(e) => setCnic(e.target.value)}
        />
        <Input
          label="Area / Location"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-300">
            Companies
          </span>
          <div className="grid grid-cols-2 gap-2">
            {ALL_COMPANIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleCompany(c)}
                className={`rounded-xl border-2 py-2.5 text-sm font-semibold transition-colors ${
                  companies.includes(c)
                    ? 'border-telecom bg-telecom-muted text-telecom'
                    : 'border-bg-tertiary bg-bg-primary text-slate-400'
                }`}
              >
                {COMPANY_LABELS[c]}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Credit Limit (PKR, 0 = unlimited)"
          type="number"
          inputMode="numeric"
          value={creditLimit || ''}
          onChange={(e) => setCreditLimit(parseFloat(e.target.value) || 0)}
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
