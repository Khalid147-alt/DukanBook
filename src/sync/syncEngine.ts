import { supabase, RECORDS_TABLE } from './supabaseClient'
import { useAppStore } from '../store/useAppStore'
import type { RemoteRecord } from '../store/types'

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error'

type Listener = (state: SyncState) => void

let currentState: SyncState = 'idle'
const listeners = new Set<Listener>()

function setState(s: SyncState) {
  currentState = s
  listeners.forEach((l) => l(s))
}

export function getSyncState() {
  return currentState
}

export function onSyncStateChange(l: Listener): () => void {
  listeners.add(l)
  l(currentState)
  return () => listeners.delete(l)
}

// A row as stored in Supabase (snake_case columns).
interface DbRow {
  id: string
  kind: string
  payload: Record<string, unknown>
  updated_at: string
  deleted: boolean
}

let syncing = false
let queuedPush = false

/**
 * Push local changes (records newer than the cursor + tombstones) to Supabase.
 * Returns the max updated_at written, or null if nothing/failed.
 */
export async function pushChanges(): Promise<void> {
  if (!supabase) return
  const store = useAppStore.getState()
  const dirty = store.getDirtyRecords()
  if (dirty.length === 0) return

  const rows = dirty.map((d) => ({
    id: d.id,
    kind: d.kind,
    payload: d.payload ?? {},
    updated_at: d.updatedAt,
    deleted: d.deleted,
  }))

  const { error } = await supabase.from(RECORDS_TABLE).upsert(rows, {
    onConflict: 'id',
  })
  if (error) throw error
}

/**
 * Pull rows changed since the cursor and merge them (last-write-wins).
 * Advances the cursor to the newest timestamp seen across push + pull.
 */
export async function pullChanges(): Promise<void> {
  if (!supabase) return
  const store = useAppStore.getState()
  const cursor = store.lastSyncedAt

  let query = supabase
    .from(RECORDS_TABLE)
    .select('id, kind, payload, updated_at, deleted')
    .order('updated_at', { ascending: true })

  if (cursor) query = query.gt('updated_at', cursor)

  const { data, error } = await query
  if (error) throw error

  const rows = (data || []) as DbRow[]
  if (rows.length > 0) {
    const remote: RemoteRecord[] = rows.map((r) => ({
      id: r.id,
      kind: r.kind as RemoteRecord['kind'],
      payload: r.payload || {},
      updatedAt: r.updated_at,
      deleted: r.deleted,
    }))
    store.applyRemoteRecords(remote)
  }
}

/**
 * Full sync: push then pull, then advance the cursor to "just now" so the next
 * round only fetches newer changes. Order matters — push first so our own
 * writes don't echo back as conflicts.
 */
export async function fullSync(): Promise<void> {
  if (!supabase) return
  if (!navigator.onLine) {
    setState('offline')
    return
  }
  // Must be authenticated.
  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) {
    setState('idle')
    return
  }

  if (syncing) {
    queuedPush = true
    return
  }
  syncing = true
  setState('syncing')

  try {
    // Stamp the cursor BEFORE the network round-trip so concurrent local edits
    // made during the sync are not skipped next time.
    const checkpoint = new Date().toISOString()
    await pushChanges()
    await pullChanges()
    useAppStore.getState().setLastSyncedAt(checkpoint)
    setState('synced')
  } catch (e) {
    console.error('[sync] failed', e)
    setState(navigator.onLine ? 'error' : 'offline')
  } finally {
    syncing = false
    if (queuedPush) {
      queuedPush = false
      void fullSync()
    }
  }
}

// ---- Lifecycle wiring ----

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let unsubStore: (() => void) | null = null
let realtimeChannel: ReturnType<NonNullable<typeof supabase>['channel']> | null =
  null
let started = false

function scheduleSync(delay = 2000) {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => void fullSync(), delay)
}

const onlineHandler = () => void fullSync()
const focusHandler = () => void fullSync()

/**
 * Begin background sync: initial sync, debounced push on local mutations,
 * sync on reconnect/focus, and a realtime subscription for instant pulls.
 * Safe to call multiple times.
 */
export function startSync() {
  if (!supabase || started) return
  started = true

  // Initial sync.
  void fullSync()

  // Debounced push whenever local data changes.
  unsubStore = useAppStore.subscribe((state, prev) => {
    const changed =
      state.walletTransactions !== prev.walletTransactions ||
      state.soundRentals !== prev.soundRentals ||
      state.retailers !== prev.retailers ||
      state.loadsReceived !== prev.loadsReceived ||
      state.loadDistributions !== prev.loadDistributions ||
      state.simSales !== prev.simSales ||
      state.tombstones !== prev.tombstones
    if (changed) scheduleSync()
  })

  window.addEventListener('online', onlineHandler)
  window.addEventListener('focus', focusHandler)

  // Realtime: another device changed a row → pull soon.
  realtimeChannel = supabase
    .channel('records-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: RECORDS_TABLE },
      () => scheduleSync(500)
    )
    .subscribe()
}

/** Tear down all sync listeners (called on sign-out). */
export function stopSync() {
  if (!started) return
  started = false
  if (debounceTimer) clearTimeout(debounceTimer)
  unsubStore?.()
  unsubStore = null
  window.removeEventListener('online', onlineHandler)
  window.removeEventListener('focus', focusHandler)
  if (realtimeChannel && supabase) {
    void supabase.removeChannel(realtimeChannel)
    realtimeChannel = null
  }
  setState('idle')
}
