import { useMemo, useState, useEffect } from 'react'
import { Plus, Search, Wallet as WalletIcon } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Input } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import { TransactionItem } from '../components/cards/TransactionItem'
import { WalletTxModal } from '../components/modals/WalletTxModal'
import { useAppStore } from '../store/useAppStore'
import { fmtPKR } from '../utils/format'
import {
  walletCommissionTotal,
  walletVolumeTotal,
} from '../utils/calculations'

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'jazzcash', label: 'JazzCash' },
  { value: 'easypaisa', label: 'EasyPaisa' },
]

const TYPE_FILTER = [
  { value: 'all', label: 'All Types' },
  { value: 'withdraw', label: 'Withdrawal' },
  { value: 'send', label: 'Money Send' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'bill', label: 'Bill Payment' },
  { value: 'other', label: 'Other' },
]

export function Wallet() {
  const transactions = useAppStore((s) => s.walletTransactions)
  const deleteTx = useAppStore((s) => s.deleteWalletTransaction)

  const [modalOpen, setModalOpen] = useState(false)
  const [tab, setTab] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [searchRaw, setSearchRaw] = useState('')
  const [search, setSearch] = useState('')

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchRaw.trim().toLowerCase()), 300)
    return () => clearTimeout(t)
  }, [searchRaw])

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (tab !== 'all' && tx.wallet !== tab) return false
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false
      if (dateFilter && tx.date !== dateFilter) return false
      if (search) {
        const hay = `${tx.mobile} ${tx.customerName}`.toLowerCase()
        if (!hay.includes(search)) return false
      }
      return true
    })
  }, [transactions, tab, typeFilter, dateFilter, search])

  const volume = walletVolumeTotal(filtered)
  const commission = walletCommissionTotal(filtered)

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this transaction?')) deleteTx(id)
  }

  return (
    <div>
      <PageHeader
        title="Wallet"
        subtitle="JazzCash & EasyPaisa"
        accent="jazz"
        right={
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus size={18} /> Add
          </Button>
        }
      />

      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mb-3" />

      {/* Controls */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Select
          options={TYPE_FILTER}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        />
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          className="w-full rounded-xl border border-bg-tertiary bg-bg-primary py-2.5 pl-10 pr-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-telecom"
          placeholder="Search by mobile or name"
          value={searchRaw}
          onChange={(e) => setSearchRaw(e.target.value)}
        />
      </div>

      {/* Stats strip */}
      <div className="mb-4 grid grid-cols-3 gap-2 rounded-2xl border border-bg-tertiary bg-bg-secondary p-3 text-center">
        <div>
          <div className="text-lg font-bold text-slate-100">
            {filtered.length}
          </div>
          <div className="text-[11px] text-slate-500">Transactions</div>
        </div>
        <div className="border-x border-bg-tertiary">
          <div className="text-lg font-bold text-slate-100">
            {fmtPKR(volume)}
          </div>
          <div className="text-[11px] text-slate-500">Volume</div>
        </div>
        <div>
          <div className="text-lg font-bold text-success">
            {fmtPKR(commission)}
          </div>
          <div className="text-[11px] text-slate-500">Commission</div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={WalletIcon}
          title="No transactions yet"
          message="Add your first JazzCash or EasyPaisa transaction to get started."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={18} /> Add Transaction
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((tx) => (
            <TransactionItem key={tx.id} tx={tx} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <WalletTxModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
