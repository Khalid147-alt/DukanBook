import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * True only when both env vars are present. When false, the whole app runs
 * in local-only mode (no login, no cloud sync) — identical to the original
 * offline behavior. This lets DukaanBook be deployed/used without Supabase.
 */
export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * The shared Supabase client, or null when not configured. Auth session is
 * persisted to localStorage by the SDK, so the owner stays logged in offline.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'dukaanbook-auth',
      },
    })
  : null

/** The single sync table. */
export const RECORDS_TABLE = 'records'

export type { RecordKind } from '../store/types'
