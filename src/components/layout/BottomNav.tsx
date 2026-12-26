import { CalendarDays, ClipboardList, Home, User, Wallet } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/event', label: 'Event', icon: CalendarDays },
  { to: '/kuota', label: 'Kuota', icon: Wallet },
  { to: '/pesanan', label: 'Pesanan', icon: ClipboardList },
  { to: '/dashboard', label: 'Akun', icon: User },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-primary-100 bg-white/95 backdrop-blur md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition ${
                  isActive ? 'text-orange-500' : 'text-slate-500'
                }`
              }
            >
              <Icon size={20} />
              {item.label}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
