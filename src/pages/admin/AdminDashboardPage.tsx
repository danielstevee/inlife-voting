import { CalendarDays, ReceiptText, Ticket, TrendingUp, Users, Vote, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getAdminStats } from '../../lib/api/admin'
import type { AdminStats } from '../../lib/api/admin'
import { getAdminOrders, orderCustomer, orderEventTitle } from '../../lib/api/orders'
import type { OrderRow } from '../../lib/api/orders'
import { formatCurrency, formatDateTime } from '../../lib/format'

const statusStyle: Record<OrderRow['status'], string> = {
 pending: 'bg-orange-50 text-orange-600',
 paid: 'bg-green-50 text-green-700',
 rejected: 'bg-red-50 text-red-600',
}

const statusLabel: Record<OrderRow['status'], string> = {
 pending: 'Menunggu Verifikasi',
 paid: 'Lunas',
 rejected: 'Ditolak',
}

export default function AdminDashboardPage() {
 const [stats, setStats] = useState<AdminStats | null>(null)
 const [orders, setOrders] = useState<OrderRow[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)

 useEffect(() => {
 let active = true
 Promise.all([getAdminStats(), getAdminOrders()])
 .then(([nextStats, nextOrders]) => {
 if (!active) return
 setStats(nextStats)
 setOrders(nextOrders)
 })
 .catch((err) => {
 if (active) setError(err instanceof Error ? err.message : 'Gagal memuat data')
 })
 .finally(() => {
 if (active) setLoading(false)
 })
 return () => {
 active = false
 }
 }, [])

 const recentOrders = orders.slice(0, 6)

 return (
 <div>
 <div className="mb-6">
 <h1 className="text-2xl font-extrabold text-primary-900">Dashboard</h1>
 <p className="mt-1 text-sm text-slate-500">Ringkasan aktivitas VoteArena.</p>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 {loading ? (
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
 {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-primary-50" />)}
 </div>
 ) : stats ? (
 <>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
 <StatCard icon={<Users size={18} />} label="Total Pengguna" value={stats.users.toLocaleString('id-ID')} />
 <StatCard icon={<Ticket size={18} />} label="Total Event" value={stats.events.toLocaleString('id-ID')} />
 <StatCard icon={<CalendarDays size={18} />} label="Total Kandidat" value={stats.candidates.toLocaleString('id-ID')} />
 <StatCard icon={<Vote size={18} />} label="Total Suara Masuk" value={stats.totalVotes.toLocaleString('id-ID')} />
 <StatCard icon={<ReceiptText size={18} />} label="Pesanan Menunggu Verifikasi" value={stats.pendingOrders.toLocaleString('id-ID')} highlight />
 <StatCard icon={<Wallet size={18} />} label="Pesanan Lunas" value={stats.paidOrders.toLocaleString('id-ID')} />
 <StatCard icon={<TrendingUp size={18} />} label="Total Pemasukan" value={formatCurrency(stats.paidRevenue)} />
 </div>

 <div className="mt-8 rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
 <div className="mb-4 flex items-center justify-between">
 <h2 className="text-lg font-bold text-primary-900">Pesanan Terbaru</h2>
 <Link to="/admin/pesanan" className="text-sm font-semibold text-primary-700 hover:underline">Lihat semua</Link>
 </div>

 {recentOrders.length === 0 ? (
 <p className="rounded-xl bg-primary-50 px-4 py-6 text-center text-sm text-slate-500">Belum ada pesanan.</p>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full min-w-[640px] text-left text-sm">
 <thead>
 <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
 <th className="py-2 pr-4 font-semibold">Tanggal</th>
 <th className="py-2 pr-4 font-semibold">Pengguna</th>
 <th className="py-2 pr-4 font-semibold">Item</th>
 <th className="py-2 pr-4 font-semibold">Total</th>
 <th className="py-2 font-semibold">Status</th>
 </tr>
 </thead>
 <tbody>
 {recentOrders.map((o) => {
 const customer = orderCustomer(o)
 return (
 <tr key={o.id} className="border-b border-primary-50 last:border-0">
 <td className="py-3 pr-4 text-slate-500">{formatDateTime(o.created_at)}</td>
 <td className="py-3 pr-4">
 <p className="font-semibold text-primary-900">{customer.full_name}</p>
 <p className="text-xs text-slate-500">{customer.email}</p>
 </td>
 <td className="py-3 pr-4 text-primary-900">{o.kind === 'ticket' ? orderEventTitle(o) : `Paket Kuota × ${o.quantity}`}</td>
 <td className="py-3 pr-4 font-semibold text-primary-900">{formatCurrency(o.total_price)}</td>
 <td className="py-3">
 <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[o.status]}`}>
 {o.status === 'pending' && !o.payment_method ? 'Belum Bayar' : statusLabel[o.status]}
 </span>
 </td>
 </tr>
 )
 })}
 </tbody>
 </table>
 </div>
 )}
 </div>
 </>
 ) : null}
 </div>
 )
}

function StatCard({ icon, label, value, highlight }: { icon: ReactNode; label: string; value: string; highlight?: boolean }) {
 return (
 <div className={`rounded-2xl border p-5 ${highlight ? 'border-orange-200 bg-orange-50' : 'border-primary-100 bg-white'}`}>
 <span className={`grid h-10 w-10 place-items-center rounded-xl ${highlight ? 'bg-orange-100 text-orange-600' : 'bg-primary-50 text-primary-700'}`}>
 {icon}
 </span>
 <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
 <p className="mt-1 text-2xl font-extrabold text-primary-900">{value}</p>
 </div>
 )
}
