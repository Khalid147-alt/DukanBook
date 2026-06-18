export type WalletProvider = 'jazzcash' | 'easypaisa'
export type WalletTxType = 'withdraw' | 'send' | 'deposit' | 'bill' | 'other'
export type PaymentStatus = 'pending' | 'partial' | 'paid'
export type ReturnStatus = 'out' | 'returned'
export type TelecomCompany = 'jazz' | 'telenor' | 'zong' | 'ufone'
export type SimType = 'prepaid' | 'postpaid' | 'data'
export type EventType =
  | 'wedding'
  | 'mehndi'
  | 'funeral'
  | 'birthday'
  | 'mosque'
  | 'event'
  | 'other'

/**
 * Fields every syncable record carries. `updatedAt` is the last-write-wins
 * clock used by the sync engine to resolve conflicts across devices.
 */
export interface Syncable {
  id: string
  createdAt: string // ISO timestamp
  updatedAt: string // ISO timestamp — last-write-wins clock for sync
}

export interface WalletTransaction extends Syncable {
  wallet: WalletProvider
  type: WalletTxType
  mobile: string
  customerName: string
  amount: number
  commission: number
  date: string // ISO YYYY-MM-DD
  time: string // HH:MM
  notes: string
}

export interface SoundRental extends Syncable {
  customerName: string
  mobile: string
  eventType: EventType
  eventAddress: string
  rentalDate: string // ISO YYYY-MM-DD
  returnDate: string // expected return
  days: number
  dailyRate: number
  totalCharge: number
  advancePaid: number
  balanceDue: number
  paymentStatus: PaymentStatus
  returnStatus: ReturnStatus
  equipmentList: string // free text: "2 speakers, 1 amp, 2 mics"
  notes: string
}

export interface Retailer extends Syncable {
  shopName: string
  ownerName: string
  mobile: string
  cnic: string // optional but useful
  area: string
  companies: TelecomCompany[]
  creditLimit: number // how much load they can take on credit
  notes: string
  isActive: boolean
}

export interface LoadReceived extends Syncable {
  company: TelecomCompany
  amount: number // total load value in PKR
  date: string
  referenceNumber: string
  notes: string
}

export interface LoadDistribution extends Syncable {
  retailerId: string
  retailerName: string // denormalized for speed
  company: TelecomCompany
  loadAmount: number // face value given to retailer
  costPrice: number // what you paid for it
  margin: number // loadAmount - costPrice = your profit
  date: string
  paymentStatus: PaymentStatus
  amountReceived: number // partial payments
  notes: string
}

export interface SimSale extends Syncable {
  retailerId: string
  retailerName: string
  company: TelecomCompany
  simType: SimType
  quantity: number
  pricePerSim: number
  totalAmount: number
  date: string
  paymentStatus: PaymentStatus
  amountReceived: number
  notes: string
}

export interface AppSettings {
  shopName: string
  ownerName: string
  ownerMobile: string
  area: string
  defaultJazzCommissionRate: number // e.g. 1.5 for 1.5%
  defaultEasypaisaCommissionRate: number
  defaultSoundDailyRate: number
  currency: 'PKR'
}

/** Shape passed to add* actions — the store fills in id/createdAt/updatedAt. */
export type NewRecord<T extends Syncable> = Omit<
  T,
  'id' | 'createdAt' | 'updatedAt'
>

/** A deleted record, kept so the deletion can propagate to other devices. */
export interface Tombstone {
  id: string
  kind: RecordKind
  deletedAt: string // ISO timestamp — also the LWW clock for the deletion
}

/** Record kinds — one per data array. Mirrors RecordKind in supabaseClient. */
export type RecordKind =
  | 'wallet'
  | 'sound'
  | 'retailer'
  | 'loadReceived'
  | 'loadDistribution'
  | 'sim'

/** A row coming back from Supabase, to be merged into local state. */
export interface RemoteRecord {
  id: string
  kind: RecordKind
  payload: Record<string, unknown>
  updatedAt: string
  deleted: boolean
}

/** A local change waiting to be pushed to Supabase. */
export interface DirtyRecord {
  id: string
  kind: RecordKind
  payload: Record<string, unknown> | null // null for tombstones
  updatedAt: string
  deleted: boolean
}

export interface AppStore {
  // Data
  walletTransactions: WalletTransaction[]
  soundRentals: SoundRental[]
  retailers: Retailer[]
  loadsReceived: LoadReceived[]
  loadDistributions: LoadDistribution[]
  simSales: SimSale[]
  settings: AppSettings

  // Sync state
  tombstones: Tombstone[]
  lastSyncedAt: string | null

  // Actions — Wallet
  addWalletTransaction: (tx: NewRecord<WalletTransaction>) => void
  deleteWalletTransaction: (id: string) => void

  // Actions — Sound
  addSoundRental: (rental: NewRecord<SoundRental>) => void
  updateSoundRental: (id: string, updates: Partial<SoundRental>) => void
  deleteSoundRental: (id: string) => void

  // Actions — Retailers
  addRetailer: (retailer: NewRecord<Retailer>) => void
  updateRetailer: (id: string, updates: Partial<Retailer>) => void
  deleteRetailer: (id: string) => void

  // Actions — Load
  addLoadReceived: (load: NewRecord<LoadReceived>) => void
  deleteLoadReceived: (id: string) => void
  addLoadDistribution: (dist: NewRecord<LoadDistribution>) => void
  updateLoadDistribution: (id: string, updates: Partial<LoadDistribution>) => void
  deleteLoadDistribution: (id: string) => void

  // Actions — SIM
  addSimSale: (sim: NewRecord<SimSale>) => void
  updateSimSale: (id: string, updates: Partial<SimSale>) => void
  deleteSimSale: (id: string) => void

  // Actions — Settings
  updateSettings: (updates: Partial<AppSettings>) => void

  // Actions — Bulk
  clearAllData: () => void

  // Actions — Sync
  /** Local records changed since `lastSyncedAt`, plus pending tombstones. */
  getDirtyRecords: () => DirtyRecord[]
  /** Merge rows pulled from Supabase using last-write-wins. */
  applyRemoteRecords: (records: RemoteRecord[]) => void
  /** Advance the incremental-pull cursor. */
  setLastSyncedAt: (iso: string) => void
}
