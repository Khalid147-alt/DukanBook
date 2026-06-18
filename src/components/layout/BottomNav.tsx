import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Wallet,
  AudioLines,
  Phone,
  BarChart3,
} from 'lucide-react'

const tabs = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/wallet', label: 'Wallet', icon: Wallet, end: false },
  { to: '/sound', label: 'Sound', icon: AudioLines, end: false },
  { to: '/telecom', label: 'Telecom', icon: Phone, end: false },
  { to: '/reports', label: 'Reports', icon: BarChart3, end: false },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-bg-tertiary bg-bg-secondary pb-safe">
      <div className="mx-auto flex max-w-[700px] items-stretch justify-around">
        {tabs.map((t) => {
          const Icon = t.icon
          return (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-telecom' : 'text-slate-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.4 : 2} />
                  <span>{t.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
