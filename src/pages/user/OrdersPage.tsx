import { Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { getMyOrders, orderEventTitle } from '../../lib/api/orders'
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

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getMyOrders()
      .then((rows) => {
        if (active) setOrders(rows)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Gagal memuat pesanan')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <PageShell title="Pesanan Saya" desc="Riwayat pembelian tiket event dan paket kuota.">
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="h-40 animate-pulse rounded-3xl bg-primary-50" />
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center">
          <Ticket className="mx-auto mb-3 text-primary-300" size={36} />
          <p className="font-semibold text-primary-900">Belum ada pesanan</p>
          <p className="mt-1 text-sm text-slate-500">Beli tiket event untuk mulai mengumpulkan suara.</p>
          <Link to="/event" className="btn-primary mt-5 text-sm">Lihat Event</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const days = o.event_day_ids?.length ?? 0
            return (
              <Link key={o.id} to={`/checkout/${o.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-primary-100 bg-white p-5 shadow-card transition hover:border-primary-300">
                <div className="flex items-center gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
                    <Ticket size={20} />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-primary-900">{o.kind === 'ticket' ? orderEventTitle(o) : 'Paket Kuota'}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[o.status]}`}>{statusLabel[o.status]}</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {o.kind === 'ticket' ? `${days} hari tiket` : `${o.quantity} paket`} · {formatDateTime(o.created_at)}
                    </p>
                  </div>
                </div>
                <span className="font-extrabold text-primary-800">{formatCurrency(o.total_price)}</span>
              </Link>
            )
          })}
        </div>
      )}
    </PageShell>
  )
}
