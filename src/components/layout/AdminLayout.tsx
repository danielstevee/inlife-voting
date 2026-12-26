import {
  ArrowLeft,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  ScanLine,
  Ticket,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const menu = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/pesanan', label: 'Pesanan', icon: ReceiptText },
  { to: '/admin/scan', label: 'Scan Tiket', icon: ScanLine },
  { to: '/admin/event', label: 'Event & Hari', icon: CalendarDays },
  { to: '/admin/kandidat', label: 'Kandidat', icon: Trophy },
  { to: '/admin/kuota', label: 'Paket Kuota', icon: Wallet },
  { to: '/admin/user', label: 'Pengguna', icon: Users },
]

export default function AdminLayout() {
  const { profile, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="sticky top-0 z-40 border-b border-primary-100 bg-white lg:static lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-16 items-center gap-2 px-5">
            <Link to="/" className="flex items-center gap-2 font-extrabold text-primary-800">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-700 to-magenta-600 text-white">
                <Ticket size={18} />
              </span>
              <span className="text-lg tracking-tight">Vote<span className="text-orange-500">Arena</span></span>
            </Link>
            <span className="ml-auto rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700">Admin</span>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-4">
            {menu.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-primary-700 text-white'
                        : 'text-slate-600 hover:bg-primary-50 hover:text-primary-700'
                    }`
                  }
                >
                  <Icon size={17} /> {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="hidden border-t border-primary-100 p-3 lg:block">
            <Link to="/" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-primary-50 hover:text-primary-700">
              <ArrowLeft size={17} /> Kembali ke Situs
            </Link>
            <button
              onClick={() => signOut()}
              className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut size={17} /> Keluar
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between gap-3 border-b border-primary-100 bg-white px-4 sm:px-6">
            <p className="text-sm font-semibold text-primary-900">Panel Admin</p>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-slate-500 sm:inline">{profile?.full_name}</span>
              <Link to="/" className="text-xs font-semibold text-primary-700 hover:underline lg:hidden">Ke situs</Link>
              <button onClick={() => signOut()} className="text-xs font-semibold text-red-600 hover:underline lg:hidden">Keluar</button>
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
