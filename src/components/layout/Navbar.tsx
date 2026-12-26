import { Ticket } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const nav = [
  { to: '/', label: 'Beranda' },
  { to: '/event', label: 'Event' },
  { to: '/kuota', label: 'Kuota' },
  { to: '/pesanan', label: 'Pesanan Saya' },
]

export default function Navbar() {
  const { user, profile, signOut, loading } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-primary-100/60 bg-white/85 backdrop-blur">
      <div className="container-page flex h-18 items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-primary-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-700 to-magenta-600 text-white">
            <Ticket size={18} />
          </span>
          <span className="text-xl tracking-tight">Vote<span className="text-orange-500">Arena</span></span>
        </Link>
        <nav className="hidden items-center gap-5 md:flex lg:gap-7">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-primary-700' : 'text-slate-600 hover:text-primary-700'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {loading ? null : user ? (
            <>
              {profile?.role === 'admin' && (
                <Link to="/admin/dashboard" className="btn-outline !px-5 !py-2.5 text-sm">Admin</Link>
              )}
              <Link to="/dashboard" className="max-w-[160px] truncate text-sm font-semibold text-primary-800 hover:text-primary-600">
                {profile?.full_name || user.email}
              </Link>
              <button onClick={() => signOut()} className="btn-outline !px-5 !py-2.5 text-sm">Keluar</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline !px-5 !py-2.5 text-sm">Masuk</Link>
              <Link to="/register" className="btn-primary !px-5 !py-2.5 text-sm">Daftar</Link>
            </>
          )}
        </div>
        {!loading && !user && (
          <Link to="/login" className="btn-primary !px-4 !py-2 text-sm md:hidden">Masuk</Link>
        )}
      </div>
    </header>
  )
}
