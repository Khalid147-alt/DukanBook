import { useEffect, useState } from 'react'
import { Cloud, CloudOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react'
import {
  onSyncStateChange,
  fullSync,
  type SyncState,
} from '../../sync/syncEngine'

const META: Record<
  SyncState,
  { label: string; cls: string; spin?: boolean }
> = {
  idle: { label: 'Local', cls: 'text-slate-500' },
  syncing: { label: 'Syncing', cls: 'text-telecom', spin: true },
  synced: { label: 'Synced', cls: 'text-success' },
  offline: { label: 'Offline', cls: 'text-warn' },
  error: { label: 'Sync error', cls: 'text-danger' },
}

export function SyncStatus() {
  const [state, setState] = useState<SyncState>('idle')

  useEffect(() => onSyncStateChange(setState), [])

  const meta = META[state]
  const Icon =
    state === 'syncing'
      ? RefreshCw
      : state === 'synced'
        ? CheckCircle2
        : state === 'offline'
          ? CloudOff
          : state === 'error'
            ? AlertCircle
            : Cloud

  return (
    <button
      onClick={() => void fullSync()}
      className={`inline-flex items-center gap-1.5 rounded-lg bg-bg-secondary px-2.5 py-1.5 text-xs font-semibold ${meta.cls}`}
      title="Tap to sync now"
    >
      <Icon size={14} className={meta.spin ? 'animate-spin' : ''} />
      {meta.label}
    </button>
  )
}
