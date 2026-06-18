import { useMemo } from 'react'
import { Download, Bell, TrendingUp, LogIn, LogOut } from 'lucide-react'
import { SummaryCard } from '../components/cards/SummaryCard'
import { PendingAlert } from '../components/cards/PendingAlert'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { SyncStatus } from '../components/layout/SyncStatus'
import { useAppStore } from '../store/useAppStore'
import { useAuth } from '../sync/AuthContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { fmtPKR, fmtFullDate, todayStr, fmtRelativeDate } from '../utils/format'
import {
  walletCommissionTotal,
  soundReceivedTotal,
  soundPendingTotal,
  soundInvoicedTotal,
  loadMarginTotal,
  loadReceivableTotal,
  simRevenueTotal,
  simReceivableTotal,
} from '../utils/calculations'

interface ActivityItem {
  id: string
  label: string
  detail: string
  amount: number
  date: string
  createdAt: string
}

export function Dashboard() {
  const store = useAppStore()
  const { isInstallable, install } = useInstallPrompt()
  const { configured, session, signOut, requestLogin } = useAuth()
  const today = todayStr()

  const {
    walletTransactions,
    soundRentals,
    loadDistributions,
    simSales,
    settings,
  } = store

  // --- Jazz / Easy split ---
  const jazzTxs = walletTransactions.filter((t) => t.wallet === 'jazzcash')
  const easyTxs = walletTransactions.filter((t) => t.wallet === 'easypaisa')

  // --- Today's income ---
  const todayWallet = walletCommissionTotal(walletTransactions, today, today)
  const todaySoundAdvance = soundReceivedTotal(soundRentals, today, today)
  const todayLoadMargin = loadMarginTotal(loadDistributions, today, today)
  const todaySim = simRevenueTotal(simSales, today, today)
  const todayTotal = todayWallet + todaySoundAdvance + todayLoadMargin + todaySim

  // --- Pending alerts ---
  const pendingAlerts = useMemo(() => {
    const items: {
      key: string
      name: string
      amount: number
      date: string
      moduleLabel: string
      tone: 'sound' | 'telecom'
    }[] = []
    soundRentals
      .filter((r) => r.balanceDue > 0)
      .forEach((r) =>
        items.push({
          key: 's' + r.id,
          name: r.customerName,
          amount: r.balanceDue,
          date: r.rentalDate,
          moduleLabel: 'Sound',
          tone: 'sound',
        })
      )
    loadDistributions
      .filter((d) => d.paymentStatus !== 'paid')
      .forEach((d) =>
        items.push({
          key: 'l' + d.id,
          name: d.retailerName,
          amount: d.loadAmount - d.amountReceived,
          date: d.date,
          moduleLabel: 'Load',
          tone: 'telecom',
        })
      )
    simSales
      .filter((s) => s.paymentStatus !== 'paid')
      .forEach((s) =>
        items.push({
          key: 'm' + s.id,
          name: s.retailerName,
          amount: s.totalAmount - s.amountReceived,
          date: s.date,
          moduleLabel: 'SIM',
          tone: 'telecom',
        })
      )
    return items.sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [soundRentals, loadDistributions, simSales])

  const totalReceivable = pendingAlerts.reduce((s, i) => s + i.amount, 0)

  // --- Recent activity (last 10 across modules) ---
  const recent = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = []
    walletTransactions.forEach((t) =>
      items.push({
        id: 'w' + t.id,
        label: t.wallet === 'jazzcash' ? 'JazzCash' : 'EasyPaisa',
        detail: `${t.mobile || t.customerName || t.type}`,
        amount: t.amount,
        date: t.date,
        createdAt: t.createdAt,
      })
    )
    soundRentals.forEach((r) =>
      items.push({
        id: 'sr' + r.id,
        label: 'Sound',
        detail: r.customerName,
        amount: r.totalCharge,
        date: r.rentalDate,
        createdAt: r.createdAt,
      })
    )
    loadDistributions.forEach((d) =>
      items.push({
        id: 'ld' + d.id,
        label: 'Load',
        detail: d.retailerName,
        amount: d.loadAmount,
        date: d.date,
        createdAt: d.createdAt,
      })
    )
    simSales.forEach((s) =>
      items.push({
        id: 'ss' + s.id,
        label: 'SIM',
        detail: s.retailerName,
        amount: s.totalAmount,
        date: s.date,
        createdAt: s.createdAt,
      })
    )
    return items
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 10)
  }, [walletTransactions, soundRentals, loadDistributions, simSales])

  const hasData =
    walletTransactions.length +
      soundRentals.length +
      loadDistributions.length +
      simSales.length >
    0

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            {settings.shopName || 'DukaanBook'}
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">{fmtFullDate()}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            {configured && session && <SyncStatus />}
            {isInstallable && (
              <Button size="sm" variant="secondary" onClick={install}>
                <Download size={16} /> Install
              </Button>
            )}
          </div>
          {configured && session && (
            <button
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300"
            >
              <LogOut size={12} /> Sign out
            </button>
          )}
        </div>
      </div>

      {/* Prompt to enable cloud backup when configured but signed out */}
      {configured && !session && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-telecom/30 bg-telecom-muted/40 p-3">
          <div className="text-sm text-slate-300">
            Your data is only on this device. Sign in to back it up.
          </div>
          <Button size="sm" onClick={requestLogin}>
            <LogIn size={16} /> Sign in
          </Button>
        </div>
      )}

      {/* Today at a glance */}
      <div className="mb-5 rounded-2xl border border-bg-tertiary border-t-[3px] border-t-telecom bg-bg-secondary p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-telecom">
          <TrendingUp size={15} /> Today at a Glance
        </div>
        <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
          <span className="text-slate-400">Wallet Commission</span>
          <span className="text-right font-semibold text-slate-100">
            {fmtPKR(todayWallet)}
          </span>
          <span className="text-slate-400">Sound Advance</span>
          <span className="text-right font-semibold text-slate-100">
            {fmtPKR(todaySoundAdvance)}
          </span>
          <span className="text-slate-400">Load Margin</span>
          <span className="text-right font-semibold text-slate-100">
            {fmtPKR(todayLoadMargin)}
          </span>
          <span className="text-slate-400">SIM Sales</span>
          <span className="text-right font-semibold text-slate-100">
            {fmtPKR(todaySim)}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-bg-tertiary pt-3">
          <span className="font-semibold text-slate-200">Total Today</span>
          <span className="text-2xl font-bold text-success">
            {fmtPKR(todayTotal)}
          </span>
        </div>
      </div>

      {/* Module summary grid */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <SummaryCard
          label="JazzCash"
          value={fmtPKR(walletCommissionTotal(jazzTxs))}
          sub={`${jazzTxs.length} transactions`}
          accent="jazz"
        />
        <SummaryCard
          label="EasyPaisa"
          value={fmtPKR(walletCommissionTotal(easyTxs))}
          sub={`${easyTxs.length} transactions`}
          accent="easy"
        />
        <SummaryCard
          label="Sound Rental"
          value={fmtPKR(soundInvoicedTotal(soundRentals))}
          sub={`${fmtPKR(soundPendingTotal(soundRentals))} pending`}
          accent="sound"
        />
        <SummaryCard
          label="Telecom"
          value={fmtPKR(loadMarginTotal(loadDistributions))}
          sub={`${fmtPKR(loadReceivableTotal(loadDistributions) + simReceivableTotal(simSales))} receivable`}
          accent="telecom"
        />
      </div>

      {/* Pending alerts */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Bell size={16} className="text-warn" /> Pending Payments
          </h2>
          {totalReceivable > 0 && (
            <span className="text-sm font-bold text-warn">
              {fmtPKR(totalReceivable)}
            </span>
          )}
        </div>
        {pendingAlerts.length === 0 ? (
          <div className="rounded-xl border border-bg-tertiary bg-bg-secondary p-4 text-center text-sm text-slate-500">
            No pending payments 🎉
          </div>
        ) : (
          <div className="space-y-2">
            {pendingAlerts.slice(0, 8).map((a) => (
              <PendingAlert
                key={a.key}
                name={a.name}
                amount={a.amount}
                date={a.date}
                moduleLabel={a.moduleLabel}
                tone={a.tone}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recent activity */}
      <div>
        <h2 className="mb-2 text-sm font-bold text-slate-200">Recent Activity</h2>
        {!hasData ? (
          <EmptyState
            icon={TrendingUp}
            title="Welcome to DukaanBook"
            message="Start by adding a wallet transaction, sound rental, or telecom load. All data stays on this device."
          />
        ) : recent.length === 0 ? (
          <div className="rounded-xl border border-bg-tertiary bg-bg-secondary p-4 text-center text-sm text-slate-500">
            No recent activity
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-bg-tertiary bg-bg-secondary p-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-slate-100">
                    {a.detail}
                  </div>
                  <div className="text-xs text-slate-500">
                    {a.label} · {fmtRelativeDate(a.date)}
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-slate-100">
                  {fmtPKR(a.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
