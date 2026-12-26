import { MessageCircle, QrCode, Ticket, Vote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { fetchMyMessages } from '../../lib/api/messages'
import type { MyMessageItem } from '../../lib/api/messages'
import { getMyOrders, orderEventTitle } from '../../lib/api/orders'
import type { OrderRow } from '../../lib/api/orders'
import { fetchMyVoteHistory } from '../../lib/api/votes'
import type { VoteHistoryItem } from '../../lib/api/votes'
import { formatCurrency, formatDateTime } from '../../lib/format'

const statusStyle: Record<OrderRow['status'], string> = {
  pending: 'bg-orange-50 text-orange-600',
  paid: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-600',
}

const statusLabel: Record<OrderRow['status'], string> = {
  pending: 'Menunggu Pembayaran',
  paid: 'Lunas',
  rejected: 'Ditolak',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [messages, setMessages] = useState<MyMessageItem[]>([])
  const [votes, setVotes] = useState<VoteHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)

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

  useEffect(() => {
    let active = true
    Promise.all([fetchMyMessages(), fetchMyVoteHistory()])
      .then(([nextMessages, nextVotes]) => {
        if (!active) return
        setMessages(nextMessages)
        setVotes(nextVotes)
      })
      .catch((err) => {
        if (active) setHistoryError(err instanceof Error ? err.message : 'Gagal memuat riwayat')
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <PageShell title="Pesanan Saya" desc="Riwayat pembelian tiket event, paket kuota, pesan dukungan, dan vote kamu.">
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
        <div className="max-h-[32rem] space-y-3 overflow-y-auto pr-1">
          {orders.map((o) => {
            const days = o.event_day_ids?.length ?? 0
            const cancelled = o.status === 'rejected' && o.reject_reason === 'Dibatalkan oleh pembeli'
            return (
              <Link key={o.id} to={`/checkout/${o.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-primary-100 bg-white p-5 transition hover:border-primary-300">
                <div className="flex items-center gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
                    <Ticket size={20} />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-primary-900">{o.kind === 'ticket' ? orderEventTitle(o) : 'Paket Kuota'}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cancelled ? 'bg-slate-100 text-slate-600' : statusStyle[o.status]}`}>
                        {cancelled ? 'Dibatalkan' : o.status === 'pending' && o.payment_method ? 'Menunggu Verifikasi' : statusLabel[o.status]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {o.kind === 'ticket' ? `${days} hari tiket` : `${o.quantity} paket`} · {formatDateTime(o.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-extrabold text-primary-800">{formatCurrency(o.total_price)}</span>
                  {o.status === 'paid' && o.kind === 'ticket' && o.days.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                      <QrCode size={12} /> E-Tiket QR
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {historyError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{historyError}</p>}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary-100 pb-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-900">
              <MessageCircle size={18} className="text-orange-500" /> Riwayat Pesan
            </h2>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700">{messages.length}</span>
          </div>

          {historyLoading ? (
            <div className="mt-3 space-y-2">
              {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-primary-50" />)}
            </div>
          ) : messages.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-primary-200 bg-primary-50/40 px-4 py-8 text-center text-sm text-slate-500">
              Belum ada pesan dukungan.
            </p>
          ) : (
            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
              {messages.map((m) => (
                <Link key={m.id} to={`/kandidat/${m.candidate_id}`} className="block rounded-2xl border border-primary-100 bg-slate-50/60 p-3 transition hover:border-primary-300">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-primary-900">{m.candidate_name}</p>
                    {m.is_anonymous && (
                      <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">Anonim</span>
                    )}
                  </div>
                  <p className="mt-1 break-words text-sm text-slate-700">{m.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(m.created_at)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary-100 pb-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-900">
              <Vote size={18} className="text-orange-500" /> Riwayat Vote
            </h2>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700">{votes.length}</span>
          </div>

          {historyLoading ? (
            <div className="mt-3 space-y-2">
              {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-primary-50" />)}
            </div>
          ) : votes.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-primary-200 bg-primary-50/40 px-4 py-8 text-center text-sm text-slate-500">
              Belum ada riwayat vote.
            </p>
          ) : (
            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
              {votes.map((v) => (
                <Link key={v.id} to={`/kandidat/${v.candidate_id}`} className="flex items-center gap-3 rounded-2xl border border-primary-100 bg-slate-50/60 p-3 transition hover:border-primary-300">
                  <img src={v.candidate_image} alt={v.candidate_name} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-primary-900">{v.candidate_name}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTime(v.created_at)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-extrabold text-primary-700">
                    +{v.amount}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageShell>
  )
}
