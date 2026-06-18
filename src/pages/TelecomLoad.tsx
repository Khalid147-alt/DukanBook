import { useState } from 'react'
import {
  Plus,
  Trash2,
  CheckCircle2,
  Phone,
  Pencil,
  Inbox,
  Send,
  CreditCard,
  Store,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadReceivedModal } from '../components/modals/LoadReceivedModal'
import { DistributionModal } from '../components/modals/DistributionModal'
import { SimSaleModal } from '../components/modals/SimSaleModal'
import { RetailerModal } from '../components/modals/RetailerModal'
import { useAppStore } from '../store/useAppStore'
import { fmtPKR, fmtRelativeDate } from '../utils/format'
import {
  loadDistributedTotal,
  loadMarginTotal,
  loadReceivableTotal,
  simRevenueTotal,
  simCountTotal,
  retailerPending,
  retailerLoadTotal,
  retailerSimTotal,
} from '../utils/calculations'
import {
  COMPANY_LABELS,
  SIM_LABELS,
  PAYMENT_LABELS,
  paymentTone,
} from '../utils/labels'
import type { Retailer } from '../store/types'

const SUB_TABS = [
  { value: 'received', label: 'Received' },
  { value: 'distributed', label: 'Distributed' },
  { value: 'sim', label: 'SIM Sales' },
  { value: 'retailers', label: 'Retailers' },
]

function StatTile({
  label,
  value,
  tone = 'text-slate-100',
}: {
  label: string
  value: string
  tone?: string
}) {
  return (
    <div className="rounded-xl border border-bg-tertiary bg-bg-secondary p-3 text-center">
      <div className={`text-base font-bold ${tone}`}>{value}</div>
      <div className="text-[11px] text-slate-500">{label}</div>
    </div>
  )
}

export function TelecomLoad() {
  const [tab, setTab] = useState('received')

  const store = useAppStore()
  const {
    loadsReceived,
    loadDistributions,
    simSales,
    retailers,
    deleteLoadReceived,
    updateLoadDistribution,
    deleteLoadDistribution,
    deleteSimSale,
    updateSimSale,
    deleteRetailer,
  } = store

  const [loadModal, setLoadModal] = useState(false)
  const [distModal, setDistModal] = useState(false)
  const [simModal, setSimModal] = useState(false)
  const [retailerModal, setRetailerModal] = useState(false)
  const [editRetailer, setEditRetailer] = useState<Retailer | null>(null)

  const totalReceived = loadsReceived.reduce((s, l) => s + l.amount, 0)
  const totalDistributed = loadDistributedTotal(loadDistributions)
  const remaining = totalReceived - totalDistributed

  const addBtn = (onClick: () => void, label: string) => (
    <Button size="sm" onClick={onClick}>
      <Plus size={18} /> {label}
    </Button>
  )

  return (
    <div>
      <PageHeader title="Telecom" subtitle="Load & SIM distribution" accent="telecom" />

      <Tabs tabs={SUB_TABS} active={tab} onChange={setTab} className="mb-4" />

      {/* ---- Load Received ---- */}
      {tab === 'received' && (
        <div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            <StatTile label="Received" value={fmtPKR(totalReceived)} />
            <StatTile label="Distributed" value={fmtPKR(totalDistributed)} />
            <StatTile
              label="Remaining"
              value={fmtPKR(remaining)}
              tone={remaining < 0 ? 'text-danger' : 'text-telecom'}
            />
          </div>
          <div className="mb-3 flex justify-end">
            {addBtn(() => setLoadModal(true), 'Add Load')}
          </div>
          {loadsReceived.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No load received yet"
              message="Record bulk load received from Jazz, Telenor, Zong or Ufone."
              action={addBtn(() => setLoadModal(true), 'Add Load')}
            />
          ) : (
            <div className="space-y-2.5">
              {loadsReceived.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center gap-3 rounded-2xl border border-bg-tertiary bg-bg-secondary p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone="telecom">{COMPANY_LABELS[l.company]}</Badge>
                      <span className="text-xs text-slate-500">
                        {fmtRelativeDate(l.date)}
                      </span>
                    </div>
                    {l.referenceNumber && (
                      <div className="mt-1 text-xs text-slate-500">
                        Ref: {l.referenceNumber}
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-slate-100">
                    {fmtPKR(l.amount)}
                  </span>
                  <button
                    onClick={() =>
                      window.confirm('Delete this load?') &&
                      deleteLoadReceived(l.id)
                    }
                    className="rounded-lg p-2 text-slate-500 hover:bg-bg-tertiary hover:text-danger"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---- Distributed ---- */}
      {tab === 'distributed' && (
        <div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            <StatTile label="Distributed" value={fmtPKR(totalDistributed)} />
            <StatTile
              label="Margin"
              value={fmtPKR(loadMarginTotal(loadDistributions))}
              tone="text-success"
            />
            <StatTile
              label="Receivable"
              value={fmtPKR(loadReceivableTotal(loadDistributions))}
              tone="text-warn"
            />
          </div>
          <div className="mb-3 flex justify-end">
            {addBtn(() => setDistModal(true), 'Distribute')}
          </div>
          {loadDistributions.length === 0 ? (
            <EmptyState
              icon={Send}
              title="No distributions yet"
              message="Give load to a retailer and track your margin."
              action={addBtn(() => setDistModal(true), 'Distribute Load')}
            />
          ) : (
            <div className="space-y-2.5">
              {loadDistributions.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-100">
                        {d.retailerName}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {COMPANY_LABELS[d.company]} · {fmtRelativeDate(d.date)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-100">
                        {fmtPKR(d.loadAmount)}
                      </div>
                      {d.margin > 0 && (
                        <div className="text-xs font-semibold text-success">
                          +{fmtPKR(d.margin)} margin
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-bg-tertiary pt-2.5">
                    <Badge tone={paymentTone(d.paymentStatus)}>
                      {PAYMENT_LABELS[d.paymentStatus]}
                    </Badge>
                    <div className="flex gap-2">
                      {d.paymentStatus !== 'paid' && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() =>
                            updateLoadDistribution(d.id, {
                              paymentStatus: 'paid',
                              amountReceived: d.loadAmount,
                            })
                          }
                        >
                          <CheckCircle2 size={14} /> Mark Paid
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-danger"
                        onClick={() =>
                          window.confirm('Delete this distribution?') &&
                          deleteLoadDistribution(d.id)
                        }
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---- SIM Sales ---- */}
      {tab === 'sim' && (
        <div>
          <div className="mb-4 grid grid-cols-2 gap-2">
            <StatTile
              label="SIM Revenue"
              value={fmtPKR(simRevenueTotal(simSales))}
            />
            <StatTile label="SIMs Sold" value={String(simCountTotal(simSales))} />
          </div>
          <div className="mb-3 flex justify-end">
            {addBtn(() => setSimModal(true), 'Add Sale')}
          </div>
          {simSales.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No SIM sales yet"
              message="Record SIM cards sold to retailers or walk-in customers."
              action={addBtn(() => setSimModal(true), 'Add SIM Sale')}
            />
          ) : (
            <div className="space-y-2.5">
              {simSales.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-100">
                        {s.retailerName}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {COMPANY_LABELS[s.company]} · {SIM_LABELS[s.simType]} ·{' '}
                        {s.quantity} × {fmtPKR(s.pricePerSim)}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {fmtRelativeDate(s.date)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-100">
                        {fmtPKR(s.totalAmount)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-bg-tertiary pt-2.5">
                    <Badge tone={paymentTone(s.paymentStatus)}>
                      {PAYMENT_LABELS[s.paymentStatus]}
                    </Badge>
                    <div className="flex gap-2">
                      {s.paymentStatus !== 'paid' && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() =>
                            updateSimSale(s.id, {
                              paymentStatus: 'paid',
                              amountReceived: s.totalAmount,
                            })
                          }
                        >
                          <CheckCircle2 size={14} /> Mark Paid
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-danger"
                        onClick={() =>
                          window.confirm('Delete this SIM sale?') &&
                          deleteSimSale(s.id)
                        }
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---- Retailers ---- */}
      {tab === 'retailers' && (
        <div>
          <div className="mb-3 flex justify-end">
            {addBtn(() => {
              setEditRetailer(null)
              setRetailerModal(true)
            }, 'Add Retailer')}
          </div>
          {retailers.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No retailers yet"
              message="Add the shops you distribute load and SIMs to."
              action={addBtn(() => {
                setEditRetailer(null)
                setRetailerModal(true)
              }, 'Add Retailer')}
            />
          ) : (
            <div className="space-y-3">
              {retailers.map((r) => {
                const pending = retailerPending(r.id, loadDistributions, simSales)
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-bold text-slate-100">
                          {r.shopName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {r.ownerName}
                          {r.area ? ` · ${r.area}` : ''}
                        </div>
                      </div>
                      {r.mobile && (
                        <a
                          href={`tel:${r.mobile}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-telecom-muted px-2.5 py-1.5 text-xs font-semibold text-telecom"
                        >
                          <Phone size={13} /> Call
                        </a>
                      )}
                    </div>

                    {r.companies.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {r.companies.map((c) => (
                          <Badge key={c} tone="telecom">
                            {COMPANY_LABELS[c]}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-bg-tertiary pt-3 text-center">
                      <div>
                        <div className="text-sm font-bold text-slate-100">
                          {fmtPKR(retailerLoadTotal(r.id, loadDistributions))}
                        </div>
                        <div className="text-[10px] text-slate-500">Load</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-100">
                          {fmtPKR(retailerSimTotal(r.id, simSales))}
                        </div>
                        <div className="text-[10px] text-slate-500">SIM</div>
                      </div>
                      <div>
                        <div
                          className={`text-sm font-bold ${pending > 0 ? 'text-warn' : 'text-success'}`}
                        >
                          {fmtPKR(pending)}
                        </div>
                        <div className="text-[10px] text-slate-500">Pending</div>
                      </div>
                    </div>

                    {r.creditLimit > 0 && (
                      <div className="mt-2 text-xs text-slate-500">
                        Credit limit: {fmtPKR(r.creditLimit)}
                      </div>
                    )}

                    <div className="mt-3 flex gap-2 border-t border-bg-tertiary pt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditRetailer(r)
                          setRetailerModal(true)
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="ml-auto text-danger"
                        onClick={() =>
                          window.confirm(`Delete ${r.shopName}?`) &&
                          deleteRetailer(r.id)
                        }
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      <LoadReceivedModal open={loadModal} onClose={() => setLoadModal(false)} />
      <DistributionModal open={distModal} onClose={() => setDistModal(false)} />
      <SimSaleModal open={simModal} onClose={() => setSimModal(false)} />
      <RetailerModal
        open={retailerModal}
        onClose={() => setRetailerModal(false)}
        editing={editRetailer}
      />
    </div>
  )
}
