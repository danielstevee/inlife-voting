import { Menu, Ticket, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const nav = [
  { to: '/', label: 'Beranda' },
  { to: '/event', label: 'Event' },
  { to: '/kandidat', label: 'Kandidat' },
  { to: '/leaderboard', label: 'Leaderboard' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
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
        <nav className="hidden items-center gap-7 md:flex">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-primary-700' : 'text-slate-600 hover:text-primary-700'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {loading ? null : user ? (
            <>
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
        <button className="md:hidden text-primary-800" onClick={() => setOpen((v) => !v)} aria-label="menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-primary-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `font-semibold ${isActive ? 'text-primary-700' : 'text-slate-600'}`}>
                {n.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setOpen(false)} className="font-semibold text-primary-800">{profile?.full_name || user.email}</Link>
                <button onClick={() => { setOpen(false); signOut() }} className="btn-outline !py-2.5 text-sm">Keluar</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-outline !py-2.5 text-sm">Masuk</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary !py-2.5 text-sm">Daftar</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
