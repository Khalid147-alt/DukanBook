import type {
  TelecomCompany,
  EventType,
  SimType,
  PaymentStatus,
} from '../store/types'

export const COMPANY_LABELS: Record<TelecomCompany, string> = {
  jazz: 'Jazz',
  telenor: 'Telenor',
  zong: 'Zong',
  ufone: 'Ufone',
}

export const COMPANY_OPTIONS = (
  Object.keys(COMPANY_LABELS) as TelecomCompany[]
).map((c) => ({ value: c, label: COMPANY_LABELS[c] }))

export const EVENT_EMOJI: Record<EventType, string> = {
  wedding: '💒',
  mehndi: '🌿',
  funeral: '🕊️',
  birthday: '🎂',
  mosque: '🕌',
  event: '🎉',
  other: '📅',
}

export const EVENT_LABELS: Record<EventType, string> = {
  wedding: 'Wedding',
  mehndi: 'Mehndi',
  funeral: 'Funeral',
  birthday: 'Birthday',
  mosque: 'Mosque',
  event: 'Event',
  other: 'Other',
}

export const EVENT_OPTIONS = (Object.keys(EVENT_LABELS) as EventType[]).map(
  (e) => ({ value: e, label: `${EVENT_EMOJI[e]} ${EVENT_LABELS[e]}` })
)

export const SIM_LABELS: Record<SimType, string> = {
  prepaid: 'Prepaid',
  postpaid: 'Postpaid',
  data: 'Data SIM',
}

export const SIM_OPTIONS = (Object.keys(SIM_LABELS) as SimType[]).map((s) => ({
  value: s,
  label: SIM_LABELS[s],
}))

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  partial: 'Partial',
  paid: 'Paid',
}

export function paymentTone(status: PaymentStatus) {
  if (status === 'paid') return 'success' as const
  if (status === 'partial') return 'warn' as const
  return 'danger' as const
}
