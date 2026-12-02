import { LogOut, Ticket, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'
import { getMyBalances } from '../../lib/api/wallet'
import type { MyBalances } from '../../lib/api/wallet'

const roleLabel: Record<string, string> = {
  penonton: 'Penonton',
  peserta: 'Peserta Lomba',
  admin: 'Admin',
}

export default function DashboardPage() {
  const { user, profile, signOut } = useAuth()
  const [balances, setBalances] = useState<MyBalances>({ global: 0, events: [] })
  const [loadingBalances, setLoadingBalances] = useState(true)

  useEffect(() => {
    if (!user) return
    let active = true
    getMyBalances(user.id)
      .then((b) => {
        if (active) setBalances(b)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingBalances(false)
      })
    return () => {
      active = false
    }
  }, [user])

  return (
    <PageShell title="Dashboard" desc="Ringkasan akun dan saldo suaramu.">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-magenta-600">Akun</p>
            <h2 className="mt-1 text-2xl font-extrabold text-primary-900">{profile?.full_name || 'Pengguna'}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <span className="mt-3 inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
              {roleLabel[profile?.role ?? 'penonton'] ?? 'Pengguna'}
            </span>
            {profile?.role === 'peserta' && (
              <p className="mt-3 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
                Kamu terdaftar sebagai peserta. Tidak bisa membeli tiket event yang kamu ikuti, tetapi boleh membeli paket kuota global untuk voting.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
            <h3 className="mb-4 text-lg font-bold text-primary-900">Saldo Suara</h3>
            {loadingBalances ? (
              <p className="text-sm text-slate-500">Memuat saldo...</p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-primary-800 to-magenta-600 px-5 py-4 text-white">
                  <div className="flex items-center gap-3">
                    <Wallet size={20} />
                    <span className="font-semibold">Kuota Global</span>
                  </div>
                  <span className="text-2xl font-extrabold">{balances.global}</span>
                </div>
                {balances.events.length === 0 ? (
                  <p className="rounded-xl bg-primary-50 px-4 py-3 text-sm text-slate-500">Belum ada saldo suara khusus event.</p>
                ) : (
                  balances.events.map((e) => (
                    <div key={`${e.event_id}-${e.category}`} className="flex items-center justify-between rounded-2xl border border-primary-100 px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Ticket size={18} className="text-orange-500" />
                        <div>
                          <p className="text-sm font-semibold text-primary-900">{e.event_title}</p>
                          <p className="text-xs text-slate-500">{e.category === 'tim' ? 'Tim Terbaik' : 'Peserta Terbaik'}</p>
                        </div>
                      </div>
                      <span className="text-lg font-extrabold text-primary-800">{e.balance}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="h-fit space-y-3 rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
          <h3 className="text-lg font-bold text-primary-900">Aksi Cepat</h3>
          <Link to="/event" className="btn-primary w-full text-sm"><Ticket size={16} /> Beli Tiket Event</Link>
          <Link to="/pesanan" className="btn-outline w-full text-sm">Pesanan Saya</Link>
          <Link to="/kandidat" className="btn-outline w-full text-sm">Lihat Kandidat</Link>
          <button onClick={() => signOut()} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-200 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50">
            <LogOut size={16} /> Keluar
          </button>
        </aside>
      </div>
    </PageShell>
  )
}
