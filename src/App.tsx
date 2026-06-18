import { Routes, Route } from 'react-router-dom'
import { BottomNav } from './components/layout/BottomNav'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Dashboard } from './pages/Dashboard'
import { Wallet } from './pages/Wallet'
import { SoundRental } from './pages/SoundRental'
import { TelecomLoad } from './pages/TelecomLoad'
import { Reports } from './pages/Reports'

export default function App() {
  return (
    <div className="mx-auto min-h-screen max-w-[700px] bg-bg-primary">
      <main className="px-4 pb-24 pt-5 pt-safe">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/sound" element={<SoundRental />} />
            <Route path="/telecom" element={<TelecomLoad />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <BottomNav />
    </div>
  )
}
