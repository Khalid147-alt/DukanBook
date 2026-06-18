import { useState, type ReactNode } from 'react'
import { LogIn, CloudUpload } from 'lucide-react'
import { useAuth } from '../sync/AuthContext'
import { useAppStore } from '../store/useAppStore'
import { Button } from './ui/Button'
import { Input } from './ui/Input'

/**
 * Decides whether to show the login screen or the app.
 *
 * - Supabase not configured → app runs purely local (no auth at all).
 * - Logged in → app, with cloud sync active.
 * - Not logged in, but local data already exists → app keeps working offline;
 *   the Dashboard shows a "sign in to back up" prompt (handled there).
 * - Not logged in AND no local data (fresh device) → show the login screen so
 *   the owner connects their account and pulls existing data down.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { configured, loading, session, loginRequested } = useAuth()

  const hasLocalData = useAppStore(
    (s) =>
      s.walletTransactions.length +
        s.soundRentals.length +
        s.retailers.length +
        s.loadsReceived.length +
        s.loadDistributions.length +
        s.simSales.length >
      0
  )

  if (!configured) return <>{children}</>

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    )
  }

  // Show login when signed out on a fresh device, or when the user explicitly
  // asks to sign in (e.g. to enable backup for existing local data).
  if (!session && (!hasLocalData || loginRequested)) {
    return <LoginScreen canCancel={hasLocalData} />
  }

  return <>{children}</>
}

function LoginScreen({ canCancel }: { canCancel: boolean }) {
  const { signIn, cancelLogin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) setError(error)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[700px] flex-col justify-center px-6">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-telecom-muted">
          <CloudUpload className="text-telecom" size={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-100">DukaanBook</h1>
        <p className="mt-1 text-sm text-slate-400">
          Sign in to sync your shop data across devices
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <div className="rounded-xl border border-danger/30 bg-red-950/40 p-3 text-sm text-danger">
            {error}
          </div>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={busy || !email.trim() || !password}
        >
          <LogIn size={18} /> {busy ? 'Signing in…' : 'Sign In'}
        </Button>
        {canCancel && (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={cancelLogin}
          >
            Continue without signing in
          </Button>
        )}
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Accounts are created by the shop administrator in Supabase.
      </p>
    </div>
  )
}
