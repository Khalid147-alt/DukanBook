import type {
  WalletTxType,
  WalletTransaction,
  SoundRental,
  LoadDistribution,
  SimSale,
} from '../store/types'
import { inRange } from './format'

// Commission auto-suggestion based on wallet transaction type + amount
const COMMISSION_RATES: Record<WalletTxType, number> = {
  withdraw: 0.015,
  send: 0.012,
  deposit: 0.005,
  bill: 0.01,
  other: 0,
}

export function suggestCommission(type: WalletTxType, amount: number): number {
  return Math.round((amount || 0) * COMMISSION_RATES[type])
}

// Sound rental balance — never negative
export function calcBalance(total: number, advance: number): number {
  return Math.max(0, (total || 0) - (advance || 0))
}

// ---- Aggregations ----

export function walletCommissionTotal(
  txs: WalletTransaction[],
  from = '',
  to = ''
): number {
  return txs
    .filter((t) => inRange(t.date, from, to))
    .reduce((sum, t) => sum + (t.commission || 0), 0)
}

export function walletVolumeTotal(
  txs: WalletTransaction[],
  from = '',
  to = ''
): number {
  return txs
    .filter((t) => inRange(t.date, from, to))
    .reduce((sum, t) => sum + (t.amount || 0), 0)
}

export function soundInvoicedTotal(
  rentals: SoundRental[],
  from = '',
  to = ''
): number {
  return rentals
    .filter((r) => inRange(r.rentalDate, from, to))
    .reduce((sum, r) => sum + (r.totalCharge || 0), 0)
}

export function soundReceivedTotal(
  rentals: SoundRental[],
  from = '',
  to = ''
): number {
  return rentals
    .filter((r) => inRange(r.rentalDate, from, to))
    .reduce((sum, r) => sum + (r.advancePaid || 0), 0)
}

export function soundPendingTotal(rentals: SoundRental[]): number {
  return rentals.reduce((sum, r) => sum + (r.balanceDue || 0), 0)
}

export function loadMarginTotal(
  dists: LoadDistribution[],
  from = '',
  to = ''
): number {
  return dists
    .filter((d) => inRange(d.date, from, to))
    .reduce((sum, d) => sum + (d.margin || 0), 0)
}

export function loadDistributedTotal(
  dists: LoadDistribution[],
  from = '',
  to = ''
): number {
  return dists
    .filter((d) => inRange(d.date, from, to))
    .reduce((sum, d) => sum + (d.loadAmount || 0), 0)
}

export function loadReceivableTotal(dists: LoadDistribution[]): number {
  return dists
    .filter((d) => d.paymentStatus !== 'paid')
    .reduce((sum, d) => sum + ((d.loadAmount || 0) - (d.amountReceived || 0)), 0)
}

export function simRevenueTotal(sims: SimSale[], from = '', to = ''): number {
  return sims
    .filter((s) => inRange(s.date, from, to))
    .reduce((sum, s) => sum + (s.totalAmount || 0), 0)
}

export function simReceivableTotal(sims: SimSale[]): number {
  return sims
    .filter((s) => s.paymentStatus !== 'paid')
    .reduce((sum, s) => sum + ((s.totalAmount || 0) - (s.amountReceived || 0)), 0)
}

export function simCountTotal(sims: SimSale[], from = '', to = ''): number {
  return sims
    .filter((s) => inRange(s.date, from, to))
    .reduce((sum, s) => sum + (s.quantity || 0), 0)
}

// Pending amount owed to shop by a specific retailer (load + sim)
export function retailerPending(
  retailerId: string,
  dists: LoadDistribution[],
  sims: SimSale[]
): number {
  const loadPending = dists
    .filter((d) => d.retailerId === retailerId && d.paymentStatus !== 'paid')
    .reduce((sum, d) => sum + ((d.loadAmount || 0) - (d.amountReceived || 0)), 0)
  const simPending = sims
    .filter((s) => s.retailerId === retailerId && s.paymentStatus !== 'paid')
    .reduce((sum, s) => sum + ((s.totalAmount || 0) - (s.amountReceived || 0)), 0)
  return loadPending + simPending
}

export function retailerLoadTotal(
  retailerId: string,
  dists: LoadDistribution[]
): number {
  return dists
    .filter((d) => d.retailerId === retailerId)
    .reduce((sum, d) => sum + (d.loadAmount || 0), 0)
}

export function retailerSimTotal(retailerId: string, sims: SimSale[]): number {
  return sims
    .filter((s) => s.retailerId === retailerId)
    .reduce((sum, s) => sum + (s.totalAmount || 0), 0)
}
