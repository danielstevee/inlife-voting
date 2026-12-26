import { Check, Eye, Loader2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { approveOrder, getAdminOrders, orderCustomer, orderEventTitle, rejectOrder } from '../../lib/api/orders'
import type { OrderRow, OrderStatus } from '../../lib/api/orders'
import { formatCurrency, formatDateTime } from '../../lib/format'

const filters: { value: 'all' | OrderStatus; label: string }[] = [
 { value: 'all', label: 'Semua' },
 { value: 'pending', label: 'Menunggu Verifikasi' },
 { value: 'paid', label: 'Lunas' },
 { value: 'rejected', label: 'Ditolak' },
]

const statusStyle: Record<OrderStatus, string> = {
 pending: 'bg-orange-50 text-orange-600',
 paid: 'bg-green-50 text-green-700',
 rejected: 'bg-red-50 text-red-600',
}

const statusLabel: Record<OrderStatus, string> = {
 pending: 'Menunggu Verifikasi',
 paid: 'Lunas',
 rejected: 'Ditolak',
}

export default function AdminOrdersPage() {
 const [orders, setOrders] = useState<OrderRow[]>([])
 const [filter, setFilter] = useState<'all' | OrderStatus>('all')
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [selected, setSelected] = useState<OrderRow | null>(null)
 const [busyId, setBusyId] = useState<string | null>(null)
 const [actionError, setActionError] = useState<string | null>(null)
 const [rejectMode, setRejectMode] = useState(false)
 const [rejectReason, setRejectReason] = useState('')

 const load = useCallback(async () => {
 try {
 const rows = await getAdminOrders()
 setOrders(rows)
 setSelected((prev) => (prev ? rows.find((row) => row.id === prev.id) ?? null : null))
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat pesanan')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => {
 void load()
 }, [load])

 const shown = orders.filter((order) => filter === 'all' || order.status === filter)

 async function onApprove(order: OrderRow) {
 setBusyId(order.id)
 setActionError(null)
 try {
 await approveOrder(order.id)
 await load()
 setSelected(null)
 } catch (err) {
 setActionError(err instanceof Error ? err.message : 'Gagal menyetujui pesanan')
 } finally {
 setBusyId(null)
 }
 }

 async function onReject(order: OrderRow) {
 setBusyId(order.id)
 setActionError(null)
 try {
 await rejectOrder(order.id, rejectReason.trim())
 await load()
 setSelected(null)
 setRejectMode(false)
 setRejectReason('')
 } catch (err) {
 setActionError(err instanceof Error ? err.message : 'Gagal menolak pesanan')
 } finally {
 setBusyId(null)
 }
 }

 function openDetail(order: OrderRow) {
 setSelected(order)
 setRejectMode(false)
 setRejectReason('')
 setActionError(null)
 }

 return (
 <div>
 <div className="mb-6">
 <h1 className="text-2xl font-extrabold text-primary-900">Pesanan</h1>
 <p className="mt-1 text-sm text-slate-500">Verifikasi pembayaran tiket event dan paket kuota.</p>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 <div className="mb-4 flex flex-wrap gap-2">
 {filters.map((f) => (
 <button
 key={f.value}
 onClick={() => setFilter(f.value)}
 className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
 filter === f.value ? 'bg-primary-700 text-white' : 'border border-primary-100 bg-white text-slate-600 hover:text-primary-700'
 }`}
 >
 {f.label}
 <span className="ml-1.5 text-xs opacity-70">
 {f.value === 'all' ? orders.length : orders.filter((o) => o.status === f.value).length}
 </span>
 </button>
 ))}
 </div>

 <div className="rounded-3xl border border-primary-100 bg-white ">
 {loading ? (
 <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
 ) : shown.length === 0 ? (
 <p className="py-16 text-center text-sm text-slate-500">Belum ada pesanan pada filter ini.</p>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full min-w-[860px] text-left text-sm">
 <thead>
 <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
 <th className="px-5 py-3 font-semibold">Tanggal</th>
 <th className="px-5 py-3 font-semibold">Pengguna</th>
 <th className="px-5 py-3 font-semibold">Item</th>
 <th className="px-5 py-3 font-semibold">Total</th>
 <th className="px-5 py-3 font-semibold">Metode</th>
 <th className="px-5 py-3 font-semibold">Status</th>
 <th className="px-5 py-3 text-right font-semibold">Aksi</th>
 </tr>
 </thead>
 <tbody>
 {shown.map((order) => {
 const customer = orderCustomer(order)
 return (
 <tr key={order.id} className="border-b border-primary-50 last:border-0">
 <td className="px-5 py-3 text-slate-500">{formatDateTime(order.created_at)}</td>
 <td className="px-5 py-3">
 <p className="font-semibold text-primary-900">{customer.full_name}</p>
 <p className="text-xs text-slate-500">{customer.email}</p>
 </td>
 <td className="px-5 py-3 text-primary-900">
 {order.kind === 'ticket'
 ? `${orderEventTitle(order)} (${order.event_day_ids.length} hari)`
 : `${order.quota_product_name ?? 'Paket Kuota'} × ${order.quantity}`}
 </td>
 <td className="px-5 py-3 font-semibold text-primary-900">{formatCurrency(order.total_price)}</td>
 <td className="px-5 py-3 text-slate-600">
 {order.payment_method === 'tunai' ? 'Tunai' : order.payment_method === 'qris' ? 'QRIS' : '-'}
 </td>
 <td className="px-5 py-3">
 <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[order.status]}`}>
 {order.status === 'pending' && !order.payment_method ? 'Belum Bayar' : statusLabel[order.status]}
 </span>
 </td>
 <td className="px-5 py-3 text-right">
 <button onClick={() => openDetail(order)} className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50">
 <Eye size={14} /> Detail
 </button>
 </td>
 </tr>
 )
 })}
 </tbody>
 </table>
 </div>
 )}
 </div>

 {selected && (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
 <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 " onClick={(e) => e.stopPropagation()}>
 <button onClick={() => setSelected(null)} className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
 <X size={18} />
 </button>

 <p className="text-xs font-semibold uppercase tracking-wide text-magenta-600">Detail Pesanan</p>
 <h2 className="mt-1 text-xl font-extrabold text-primary-900">
 {selected.kind === 'ticket' ? orderEventTitle(selected) : selected.quota_product_name ?? 'Paket Kuota'}
 </h2>
 <p className="text-xs text-slate-500">#{selected.id}</p>

 <dl className="mt-4 space-y-2.5 rounded-2xl border border-primary-100 bg-primary-50/50 p-4 text-sm">
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Pengguna</dt>
 <dd className="text-right font-semibold text-primary-900">
 {orderCustomer(selected).full_name}
 <span className="block text-xs font-normal text-slate-500">{orderCustomer(selected).email}</span>
 </dd>
 </div>
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Jenis</dt>
 <dd className="font-semibold text-primary-900">{selected.kind === 'ticket' ? `Tiket Event (${selected.event_day_ids.length} hari)` : `Paket Kuota (${selected.quantity} paket)`}</dd>
 </div>
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Total</dt>
 <dd className="font-extrabold text-orange-500">{formatCurrency(selected.total_price)}</dd>
 </div>
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Metode</dt>
 <dd className="font-semibold text-primary-900">
 {selected.payment_method === 'tunai' ? 'Tunai' : selected.payment_method === 'qris' ? 'QRIS' : 'Belum dipilih'}
 </dd>
 </div>
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Waktu</dt>
 <dd className="font-semibold text-primary-900">{formatDateTime(selected.created_at)}</dd>
 </div>
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Status</dt>
 <dd>
 <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[selected.status]}`}>
 {selected.status === 'pending' && !selected.payment_method ? 'Belum Bayar' : statusLabel[selected.status]}
 </span>
 </dd>
 </div>
 {selected.reject_reason && (
 <div className="flex justify-between gap-3">
 <dt className="text-slate-500">Alasan ditolak</dt>
 <dd className="text-right font-semibold text-red-600">{selected.reject_reason}</dd>
 </div>
 )}
 </dl>

 {selected.proof_url ? (
 <div className="mt-4">
 <p className="mb-2 text-sm font-semibold text-primary-900">Bukti Pembayaran</p>
 <a href={selected.proof_url} target="_blank" rel="noreferrer">
 <img src={selected.proof_url} alt="Bukti pembayaran" className="max-h-64 w-full rounded-2xl border border-primary-100 object-contain" />
 </a>
 </div>
 ) : (
 <p className="mt-4 rounded-xl bg-primary-50 px-4 py-3 text-xs text-slate-500">Tidak ada bukti pembayaran yang diupload.</p>
 )}

 {actionError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{actionError}</p>}

 {selected.status === 'pending' && selected.payment_method && !rejectMode && (
 <div className="mt-5 flex gap-2">
 <button
 onClick={() => onApprove(selected)}
 disabled={busyId === selected.id}
 className="btn-primary flex-1 text-sm disabled:opacity-60"
 >
 {busyId === selected.id ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Terima & Isi Saldo
 </button>
 <button
 onClick={() => setRejectMode(true)}
 disabled={busyId === selected.id}
 className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-red-200 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
 >
 <X size={16} /> Tolak
 </button>
 </div>
 )}

 {selected.status === 'pending' && selected.payment_method && rejectMode && (
 <div className="mt-5 rounded-2xl border border-red-100 bg-red-50/50 p-4">
 <label className="mb-1 block text-sm font-semibold text-red-700">Alasan penolakan (opsional)</label>
 <textarea
 value={rejectReason}
 onChange={(e) => setRejectReason(e.target.value)}
 rows={3}
 placeholder="Contoh: Bukti bayar tidak valid"
 className="w-full rounded-xl border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-400"
 />
 <div className="mt-3 flex gap-2">
 <button
 onClick={() => onReject(selected)}
 disabled={busyId === selected.id}
 className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
 >
 {busyId === selected.id && <Loader2 size={15} className="animate-spin" />} Konfirmasi Tolak
 </button>
 <button
 onClick={() => { setRejectMode(false); setRejectReason('') }}
 className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
 >
 Batal
 </button>
 </div>
 </div>
 )}

 {selected.status === 'pending' && !selected.payment_method && (
 <p className="mt-5 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
 Pengguna belum mengirim metode pembayaran. Pesanan belum bisa diproses.
 </p>
 )}
 </div>
 </div>
 )}
 </div>
 )
}
