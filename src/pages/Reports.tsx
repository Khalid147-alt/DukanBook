import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { Download, Save, Trash2, FileText } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { useAppStore } from '../store/useAppStore'
import { useDateFilter, type RangePreset } from '../hooks/useDateFilter'
import { exportToCSV } from '../utils/export'
import { fmtPKR, fmtDate, inRange } from '../utils/format'
import {
  walletCommissionTotal,
  soundReceivedTotal,
  loadMarginTotal,
  simRevenueTotal,
  loadReceivableTotal,
  simReceivableTotal,
  soundPendingTotal,
} from '../utils/calculations'

const PRESETS: { value: RangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'all', label: 'All Time' },
]

const MODULE_FILTER = [
  { value: 'all', label: 'All Modules' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'sound', label: 'Sound Rental' },
  { value: 'load', label: 'Load Distribution' },
  { value: 'sim', label: 'SIM Sales' },
]

interface LedgerRow {
  id: string
  module: string
  date: string
  name: string
  detail: string
  amount: number
}

export function Reports() {
  const store = useAppStore()
  const { range, preset, setPreset, setCustomRange } = useDateFilter('month')
  const { from, to } = range

  const jazz = useMemo(
    () =>
      walletCommissionTotal(
        store.walletTransactions.filter((t) => t.wallet === 'jazzcash'),
        from,
        to
      ),
    [store.walletTransactions, from, to]
  )
  const easy = useMemo(
    () =>
      walletCommissionTotal(
        store.walletTransactions.filter((t) => t.wallet === 'easypaisa'),
        from,
        to
      ),
    [store.walletTransactions, from, to]
  )
  const sound = soundReceivedTotal(store.soundRentals, from, to)
  const loadMargin = loadMarginTotal(store.loadDistributions, from, to)
  const simRev = simRevenueTotal(store.simSales, from, to)
  const totalIncome = jazz + easy + sound + loadMargin + simRev

  const chartData = [
    { name: 'JazzCash', value: Math.round(jazz) },
    { name: 'EasyPaisa', value: Math.round(easy) },
    { name: 'Sound', value: Math.round(sound) },
    { name: 'Load', value: Math.round(loadMargin) },
    { name: 'SIM', value: Math.round(simRev) },
  ]

  // Daily trend (only if range > 7 days or all-time)
  const showTrend = useMemo(() => {
    if (!from || !to) return true
    const days =
      (new Date(to).getTime() - new Date(from).getTime()) / 86400000
    return days > 7
  }, [from, to])

  const trendData = useMemo(() => {
    const map = new Map<string, number>()
    const add = (date: string, amount: number) => {
      if (!inRange(date, from, to)) return
      map.set(date, (map.get(date) || 0) + amount)
    }
    store.walletTransactions.forEach((t) => add(t.date, t.commission))
    store.soundRentals.forEach((r) => add(r.rentalDate, r.advancePaid))
    store.loadDistributions.forEach((d) => add(d.date, d.margin))
    store.simSales.forEach((s) => add(s.date, s.totalAmount))
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([date, value]) => ({ date: date.slice(5), value: Math.round(value) }))
  }, [store, from, to])

  // Outstanding receivables grouped
  const outstanding = useMemo(() => {
    const soundItems = store.soundRentals
      .filter((r) => r.balanceDue > 0)
      .map((r) => ({ name: r.customerName, amount: r.balanceDue, date: r.rentalDate }))
    const loadItems = store.loadDistributions
      .filter((d) => d.paymentStatus !== 'paid')
      .map((d) => ({
        name: d.retailerName,
        amount: d.loadAmount - d.amountReceived,
        date: d.date,
      }))
    const simItems = store.simSales
      .filter((s) => s.paymentStatus !== 'paid')
      .map((s) => ({
        name: s.retailerName,
        amount: s.totalAmount - s.amountReceived,
        date: s.date,
      }))
    return { soundItems, loadItems, simItems }
  }, [store])

  const totalOutstanding =
    soundPendingTotal(store.soundRentals) +
    loadReceivableTotal(store.loadDistributions) +
    simReceivableTotal(store.simSales)

  // Ledger
  const [moduleFilter, setModuleFilter] = useState('all')
  const ledger = useMemo<LedgerRow[]>(() => {
    const rows: LedgerRow[] = []
    if (moduleFilter === 'all' || moduleFilter === 'wallet') {
      store.walletTransactions
        .filter((t) => inRange(t.date, from, to))
        .forEach((t) =>
          rows.push({
            id: 'w' + t.id,
            module: 'Wallet',
            date: t.date,
            name: t.mobile || t.customerName || '—',
            detail: t.wallet,
            amount: t.amount,
          })
        )
    }
    if (moduleFilter === 'all' || moduleFilter === 'sound') {
      store.soundRentals
        .filter((r) => inRange(r.rentalDate, from, to))
        .forEach((r) =>
          rows.push({
            id: 'sr' + r.id,
            module: 'Sound',
            date: r.rentalDate,
            name: r.customerName,
            detail: r.eventType,
            amount: r.totalCharge,
          })
        )
    }
    if (moduleFilter === 'all' || moduleFilter === 'load') {
      store.loadDistributions
        .filter((d) => inRange(d.date, from, to))
        .forEach((d) =>
          rows.push({
            id: 'ld' + d.id,
            module: 'Load',
            date: d.date,
            name: d.retailerName,
            detail: d.company,
            amount: d.loadAmount,
          })
        )
    }
    if (moduleFilter === 'all' || moduleFilter === 'sim') {
      store.simSales
        .filter((s) => inRange(s.date, from, to))
        .forEach((s) =>
          rows.push({
            id: 'ss' + s.id,
            module: 'SIM',
            date: s.date,
            name: s.retailerName,
            detail: `${s.company} x${s.quantity}`,
            amount: s.totalAmount,
          })
        )
    }
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [store, moduleFilter, from, to])

  return (
    <div>
      <PageHeader title="Reports" subtitle="Income, receivables & settings" accent="telecom" />

      {/* Date range presets */}
      <div className="mb-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPreset(p.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              preset === p.value
                ? 'bg-telecom-dark text-white'
                : 'bg-bg-secondary text-slate-400'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2">
        <Input
          label="From"
          type="date"
          value={from}
          onChange={(e) => setCustomRange({ from: e.target.value })}
        />
        <Input
          label="To"
          type="date"
          value={to}
          onChange={(e) => setCustomRange({ to: e.target.value })}
        />
      </div>

      {/* Income summary */}
      <h2 className="mb-2 text-sm font-bold text-slate-200">Income Summary</h2>
      <div className="mb-3 grid grid-cols-2 gap-3">
        <IncomeTile label="JazzCash" value={jazz} accent="border-t-jazz" />
        <IncomeTile label="EasyPaisa" value={easy} accent="border-t-easy" />
        <IncomeTile label="Sound Income" value={sound} accent="border-t-sound" />
        <IncomeTile label="Load Margin" value={loadMargin} accent="border-t-telecom" />
        <IncomeTile label="SIM Revenue" value={simRev} accent="border-t-telecom" />
        <div className="rounded-2xl border border-telecom/40 border-t-[3px] border-t-telecom bg-telecom-muted/40 p-4">
          <div className="text-xs uppercase tracking-wide text-telecom">
            Total Income
          </div>
          <div className="mt-1 text-xl font-bold text-slate-100">
            {fmtPKR(totalIncome)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <h2 className="mb-2 mt-5 text-sm font-bold text-slate-200">
        Income by Module
      </h2>
      <div className="mb-4 rounded-2xl border border-bg-tertiary bg-bg-secondary p-3">
        {totalIncome === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No income in this period.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} width={45} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  color: '#e2e8f0',
                }}
                formatter={(v: number) => fmtPKR(v)}
              />
              <Bar dataKey="value" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {showTrend && trendData.length > 1 && (
        <>
          <h2 className="mb-2 text-sm font-bold text-slate-200">
            Daily Income Trend
          </h2>
          <div className="mb-4 rounded-2xl border border-bg-tertiary bg-bg-secondary p-3">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} width={45} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: 12,
                    color: '#e2e8f0',
                  }}
                  formatter={(v: number) => fmtPKR(v)}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#4ade80"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {/* Outstanding receivables */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-200">
            Outstanding Receivables
          </h2>
          <span className="text-sm font-bold text-warn">
            {fmtPKR(totalOutstanding)}
          </span>
        </div>
        {totalOutstanding === 0 ? (
          <div className="rounded-xl border border-bg-tertiary bg-bg-secondary p-4 text-center text-sm text-slate-500">
            Nothing outstanding 🎉
          </div>
        ) : (
          <div className="space-y-3">
            <ReceivableGroup
              title="Sound Rentals"
              items={outstanding.soundItems}
            />
            <ReceivableGroup title="Load" items={outstanding.loadItems} />
            <ReceivableGroup title="SIM" items={outstanding.simItems} />
          </div>
        )}
      </div>

      {/* Ledger */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-200">Transaction Ledger</h2>
        <Button size="sm" variant="secondary" onClick={() => exportToCSV(store, from, to)}>
          <Download size={16} /> CSV
        </Button>
      </div>
      <Select
        options={MODULE_FILTER}
        value={moduleFilter}
        onChange={(e) => setModuleFilter(e.target.value)}
        className="mb-3"
      />
      {ledger.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No transactions in range"
          message="Adjust the date range or add some records."
        />
      ) : (
        <div className="space-y-2">
          {ledger.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between rounded-xl border border-bg-tertiary bg-bg-secondary p-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{row.module}</Badge>
                  <span className="truncate text-sm font-medium text-slate-100">
                    {row.name}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {row.detail} · {fmtDate(row.date)}
                </div>
              </div>
              <span className="shrink-0 font-semibold text-slate-100">
                {fmtPKR(row.amount)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Settings */}
      <SettingsSection />
    </div>
  )
}

function IncomeTile({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent: string
}) {
  return (
    <div
      className={`rounded-2xl border border-bg-tertiary border-t-[3px] bg-bg-secondary p-4 ${accent}`}
    >
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-xl font-bold text-slate-100">{fmtPKR(value)}</div>
    </div>
  )
}

function ReceivableGroup({
  title,
  items,
}: {
  title: string
  items: { name: string; amount: number; date: string }[]
}) {
  if (items.length === 0) return null
  const total = items.reduce((s, i) => s + i.amount, 0)
  return (
    <div className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-300">{title}</span>
        <span className="text-sm font-bold text-warn">{fmtPKR(total)}</span>
      </div>
      <div className="space-y-1.5">
        {items.map((i, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between text-sm"
          >
            <span className="truncate text-slate-400">
              {i.name} · {fmtDate(i.date)}
            </span>
            <span className="shrink-0 font-medium text-slate-200">
              {fmtPKR(i.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsSection() {
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const clearAllData = useAppStore((s) => s.clearAllData)

  const [form, setForm] = useState(settings)
  const [saved, setSaved] = useState(false)

  const update = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }))
    setSaved(false)
  }

  const handleSave = () => {
    updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClear = () => {
    if (!window.confirm('This will delete ALL data permanently. Continue?')) return
    if (!window.confirm('Are you absolutely sure? This cannot be undone.')) return
    clearAllData()
    window.alert('All data cleared.')
  }

  return (
    <div className="mt-8 border-t border-bg-tertiary pt-6">
      <h2 className="mb-3 text-sm font-bold text-slate-200">Settings</h2>
      <div className="space-y-4">
        <Input
          label="Shop Name"
          value={form.shopName}
          onChange={(e) => update({ shopName: e.target.value })}
        />
        <Input
          label="Owner Name"
          value={form.ownerName}
          onChange={(e) => update({ ownerName: e.target.value })}
        />
        <Input
          label="Owner Mobile"
          type="tel"
          value={form.ownerMobile}
          onChange={(e) => update({ ownerMobile: e.target.value })}
        />
        <Input
          label="Area"
          value={form.area}
          onChange={(e) => update({ area: e.target.value })}
        />
        <Input
          label="Default Sound Daily Rate (PKR)"
          type="number"
          inputMode="numeric"
          value={form.defaultSoundDailyRate || ''}
          onChange={(e) =>
            update({ defaultSoundDailyRate: parseFloat(e.target.value) || 0 })
          }
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Jazz Commission %"
            type="number"
            inputMode="decimal"
            value={form.defaultJazzCommissionRate || ''}
            onChange={(e) =>
              update({
                defaultJazzCommissionRate: parseFloat(e.target.value) || 0,
              })
            }
          />
          <Input
            label="EasyPaisa Commission %"
            type="number"
            inputMode="decimal"
            value={form.defaultEasypaisaCommissionRate || ''}
            onChange={(e) =>
              update({
                defaultEasypaisaCommissionRate: parseFloat(e.target.value) || 0,
              })
            }
          />
        </div>
        <Button className="w-full" variant="success" onClick={handleSave}>
          <Save size={18} /> {saved ? 'Saved!' : 'Save Settings'}
        </Button>
      </div>

      {/* Danger zone */}
      <div className="mt-6 rounded-2xl border border-danger/30 bg-red-950/20 p-4">
        <h3 className="text-sm font-bold text-danger">Danger Zone</h3>
        <p className="mt-1 text-xs text-slate-400">
          Permanently delete all transactions, rentals, retailers and sales.
          This cannot be undone.
        </p>
        <Button
          className="mt-3 w-full"
          variant="danger"
          onClick={handleClear}
        >
          <Trash2 size={18} /> Clear All Data
        </Button>
      </div>
    </div>
  )
}
