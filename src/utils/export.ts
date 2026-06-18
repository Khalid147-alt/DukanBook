import type { AppStore } from '../store/types'
import { inRange } from './format'

function esc(v: string | number): string {
  const s = String(v ?? '')
  return '"' + s.replace(/"/g, '""') + '"'
}

export function exportToCSV(store: AppStore, from: string, to: string) {
  const rows: string[] = [
    'Module,Date,Time,Customer/Retailer,Detail,Amount (PKR),Commission/Margin (PKR),Status,Notes',
  ]

  // Wallet
  store.walletTransactions
    .filter((tx) => inRange(tx.date, from, to))
    .forEach((tx) => {
      rows.push(
        [
          'Wallet',
          tx.date,
          tx.time,
          esc(`${tx.mobile} ${tx.customerName}`),
          esc(`${tx.wallet} - ${tx.type}`),
          tx.amount,
          tx.commission,
          'completed',
          esc(tx.notes),
        ].join(',')
      )
    })

  // Sound Rentals
  store.soundRentals
    .filter((r) => inRange(r.rentalDate, from, to))
    .forEach((r) => {
      rows.push(
        [
          'Sound Rental',
          r.rentalDate,
          '',
          esc(`${r.customerName} ${r.mobile}`),
          esc(`${r.eventType} - ${r.days} days`),
          r.totalCharge,
          '',
          r.paymentStatus,
          esc(r.notes),
        ].join(',')
      )
    })

  // Load Distributions
  store.loadDistributions
    .filter((d) => inRange(d.date, from, to))
    .forEach((d) => {
      rows.push(
        [
          'Load Distribution',
          d.date,
          '',
          esc(d.retailerName),
          esc(`${d.company} load`),
          d.loadAmount,
          d.margin,
          d.paymentStatus,
          esc(d.notes),
        ].join(',')
      )
    })

  // SIM Sales
  store.simSales
    .filter((s) => inRange(s.date, from, to))
    .forEach((s) => {
      rows.push(
        [
          'SIM Sale',
          s.date,
          '',
          esc(s.retailerName),
          esc(`${s.company} ${s.simType} x${s.quantity}`),
          s.totalAmount,
          '',
          s.paymentStatus,
          esc(s.notes),
        ].join(',')
      )
    })

  const csv = rows.join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `DukaanBook_${from || 'all'}_to_${to || 'all'}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
