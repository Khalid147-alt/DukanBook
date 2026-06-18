import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nanoid } from 'nanoid'
import type {
  AppStore,
  AppSettings,
  Syncable,
  Tombstone,
  RecordKind,
  RemoteRecord,
  DirtyRecord,
  WalletTransaction,
  SoundRental,
  Retailer,
  LoadReceived,
  LoadDistribution,
  SimSale,
} from './types'

const defaultSettings: AppSettings = {
  shopName: '',
  ownerName: '',
  ownerMobile: '',
  area: '',
  defaultJazzCommissionRate: 1.5,
  defaultEasypaisaCommissionRate: 1.2,
  defaultSoundDailyRate: 1500,
  currency: 'PKR',
}

const now = () => new Date().toISOString()

// Maps a record kind to the store array that holds it. Keeps the sync helpers
// generic so we don't repeat per-kind logic.
const KIND_TO_ARRAY: Record<RecordKind, keyof AppStore> = {
  wallet: 'walletTransactions',
  sound: 'soundRentals',
  retailer: 'retailers',
  loadReceived: 'loadsReceived',
  loadDistribution: 'loadDistributions',
  sim: 'simSales',
}

const ALL_KINDS = Object.keys(KIND_TO_ARRAY) as RecordKind[]

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => {
      // Adds id/createdAt/updatedAt and prepends to an array.
      const addTo = <T extends Syncable>(
        key: keyof AppStore,
        record: Omit<T, 'id' | 'createdAt' | 'updatedAt'>
      ) =>
        set((s) => {
          const stamped = {
            ...record,
            id: nanoid(),
            createdAt: now(),
            updatedAt: now(),
          } as T
          return {
            [key]: [stamped, ...(s[key] as unknown as T[])],
          } as Partial<AppStore>
        })

      // Patches a record by id and bumps updatedAt.
      const updateIn = <T extends Syncable>(
        key: keyof AppStore,
        id: string,
        updates: Partial<T>
      ) =>
        set((s) => ({
          [key]: (s[key] as unknown as T[]).map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: now() } : r
          ),
        }) as Partial<AppStore>)

      // Removes a record by id and records a tombstone so the deletion syncs.
      const deleteFrom = <T extends Syncable>(
        key: keyof AppStore,
        kind: RecordKind,
        id: string
      ) =>
        set((s) => ({
          [key]: (s[key] as unknown as T[]).filter((r) => r.id !== id),
          tombstones: [
            ...s.tombstones.filter((t) => t.id !== id),
            { id, kind, deletedAt: now() },
          ],
        }) as Partial<AppStore>)

      return {
        // Data
        walletTransactions: [],
        soundRentals: [],
        retailers: [],
        loadsReceived: [],
        loadDistributions: [],
        simSales: [],
        settings: defaultSettings,

        // Sync state
        tombstones: [],
        lastSyncedAt: null,

        // Wallet
        addWalletTransaction: (tx) =>
          addTo<WalletTransaction>('walletTransactions', tx),
        deleteWalletTransaction: (id) =>
          deleteFrom<WalletTransaction>('walletTransactions', 'wallet', id),

        // Sound
        addSoundRental: (rental) => addTo<SoundRental>('soundRentals', rental),
        updateSoundRental: (id, updates) =>
          updateIn<SoundRental>('soundRentals', id, updates),
        deleteSoundRental: (id) =>
          deleteFrom<SoundRental>('soundRentals', 'sound', id),

        // Retailers
        addRetailer: (retailer) => addTo<Retailer>('retailers', retailer),
        updateRetailer: (id, updates) =>
          updateIn<Retailer>('retailers', id, updates),
        deleteRetailer: (id) => deleteFrom<Retailer>('retailers', 'retailer', id),

        // Load
        addLoadReceived: (load) => addTo<LoadReceived>('loadsReceived', load),
        deleteLoadReceived: (id) =>
          deleteFrom<LoadReceived>('loadsReceived', 'loadReceived', id),
        addLoadDistribution: (dist) =>
          addTo<LoadDistribution>('loadDistributions', dist),
        updateLoadDistribution: (id, updates) =>
          updateIn<LoadDistribution>('loadDistributions', id, updates),
        deleteLoadDistribution: (id) =>
          deleteFrom<LoadDistribution>(
            'loadDistributions',
            'loadDistribution',
            id
          ),

        // SIM
        addSimSale: (sim) => addTo<SimSale>('simSales', sim),
        updateSimSale: (id, updates) =>
          updateIn<SimSale>('simSales', id, updates),
        deleteSimSale: (id) => deleteFrom<SimSale>('simSales', 'sim', id),

        // Settings
        updateSettings: (updates) =>
          set((s) => ({ settings: { ...s.settings, ...updates } })),

        // Bulk
        clearAllData: () =>
          set((s) => {
            // Tombstone everything so the wipe propagates to other devices.
            const deletedAt = now()
            const tombs: Tombstone[] = []
            for (const kind of ALL_KINDS) {
              const arr = s[KIND_TO_ARRAY[kind]] as Syncable[]
              arr.forEach((r) => tombs.push({ id: r.id, kind, deletedAt }))
            }
            return {
              walletTransactions: [],
              soundRentals: [],
              retailers: [],
              loadsReceived: [],
              loadDistributions: [],
              simSales: [],
              tombstones: [...s.tombstones, ...tombs],
            }
          }),

        // ---- Sync helpers ----

        getDirtyRecords: () => {
          const s = get()
          const cursor = s.lastSyncedAt || ''
          const dirty: DirtyRecord[] = []

          for (const kind of ALL_KINDS) {
            const arr = s[KIND_TO_ARRAY[kind]] as Syncable[]
            for (const r of arr) {
              if (!cursor || r.updatedAt > cursor) {
                dirty.push({
                  id: r.id,
                  kind,
                  payload: r as unknown as Record<string, unknown>,
                  updatedAt: r.updatedAt,
                  deleted: false,
                })
              }
            }
          }

          for (const t of s.tombstones) {
            if (!cursor || t.deletedAt > cursor) {
              dirty.push({
                id: t.id,
                kind: t.kind,
                payload: null,
                updatedAt: t.deletedAt,
                deleted: true,
              })
            }
          }

          return dirty
        },

        applyRemoteRecords: (records: RemoteRecord[]) =>
          set((s) => {
            const patch: Partial<AppStore> = {}
            // Work on copies of the affected arrays.
            const arrays = new Map<RecordKind, Syncable[]>()
            const getArr = (kind: RecordKind) => {
              if (!arrays.has(kind)) {
                arrays.set(kind, [...(s[KIND_TO_ARRAY[kind]] as Syncable[])])
              }
              return arrays.get(kind)!
            }
            let tombstones = s.tombstones

            for (const remote of records) {
              const arr = getArr(remote.kind)
              const idx = arr.findIndex((r) => r.id === remote.id)
              const local = idx >= 0 ? arr[idx] : undefined

              if (remote.deleted) {
                // Remote deletion: drop local if remote is newer.
                if (!local || remote.updatedAt >= local.updatedAt) {
                  if (idx >= 0) arr.splice(idx, 1)
                  // Keep a tombstone locally too (newest wins).
                  tombstones = [
                    ...tombstones.filter((t) => t.id !== remote.id),
                    {
                      id: remote.id,
                      kind: remote.kind,
                      deletedAt: remote.updatedAt,
                    },
                  ]
                }
                continue
              }

              // Remote upsert: apply if newer than local (or local absent).
              if (!local || remote.updatedAt > local.updatedAt) {
                const merged = {
                  ...(remote.payload as object),
                  id: remote.id,
                  updatedAt: remote.updatedAt,
                } as Syncable
                if (idx >= 0) arr[idx] = merged
                else arr.unshift(merged)
                // A live record supersedes any local tombstone for the same id
                // only if the record is newer.
                tombstones = tombstones.filter(
                  (t) => t.id !== remote.id || t.deletedAt > remote.updatedAt
                )
              }
            }

            for (const [kind, arr] of arrays) {
              ;(patch as Record<string, unknown>)[KIND_TO_ARRAY[kind]] = arr
            }
            patch.tombstones = tombstones
            return patch
          }),

        setLastSyncedAt: (iso: string) => set({ lastSyncedAt: iso }),
      }
    },
    {
      name: 'dukaanbook-v1',
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted || {}) as Record<string, unknown>
        if (version < 2) {
          // Backfill updatedAt from createdAt and init sync fields.
          for (const kind of ALL_KINDS) {
            const key = KIND_TO_ARRAY[kind]
            const arr = state[key] as Array<Record<string, unknown>> | undefined
            if (Array.isArray(arr)) {
              state[key] = arr.map((r) => ({
                ...r,
                updatedAt: (r.updatedAt as string) || (r.createdAt as string) || now(),
              }))
            }
          }
          state.tombstones = state.tombstones || []
          state.lastSyncedAt = state.lastSyncedAt ?? null
        }
        return state as unknown as AppStore
      },
    }
  )
)
