import { Banknote, CheckCircle2, Clock, Loader2, QrCode, ShieldCheck, Ticket, Upload, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import ETicketCard from '../../components/ticket/ETicketCard'
import { useAuth } from '../../context/AuthContext'
import { cancelOrder, getOrderById, orderEventTitle, submitPayment, uploadPaymentProof } from '../../lib/api/orders'
import type { OrderRow, PaymentMethod } from '../../lib/api/orders'
import { formatCurrency, formatDateTime } from '../../lib/format'

const methodLabel: Record<PaymentMethod, string> = {
  tunai: 'Tunai',
  qris: 'QRIS',
}

export default function CheckoutPage() {
  const { orderId } = useParams()
  const { profile } = useAuth()
  const [order, setOrder] = useState<OrderRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('tunai')
  const [proof, setProof] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    let active = true
    getOrderById(orderId)
      .then((row) => {
        if (active) setOrder(row)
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
  }, [orderId])

  async function reload(id: string) {
    const fresh = await getOrderById(id)
    setOrder(fresh)
  }

  async function onSubmitPayment() {
    if (!order) return
    setSubmitting(true)
    setPayError(null)
    try {
      let proofUrl: string | null = null
      if (proof) proofUrl = await uploadPaymentProof(order.id, proof)
      await submitPayment(order.id, method, proofUrl)
      await reload(order.id)
      setProof(null)
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Gagal mengirim pembayaran')
    } finally {
      setSubmitting(false)
    }
  }

  async function onCancelOrder() {
    if (!order || cancelling) return
    if (!window.confirm('Batalkan pesanan ini? Stok akan dikembalikan.')) return
    setCancelling(true)
    setPayError(null)
    try {
      await cancelOrder(order.id)
      await reload(order.id)
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Gagal membatalkan pesanan')
    } finally {
      setCancelling(false)
    }
  }

  const awaiting = order?.status === 'pending' && !!order.payment_method
  const cancelled = order?.status === 'rejected' && order.reject_reason === 'Dibatalkan oleh pembeli'

  return (
    <PageShell title="Detail Pesanan" desc="Ringkasan pesanan dan pembayaran.">
      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
      ) : error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      ) : order ? (
        <div className="mx-auto max-w-xl rounded-3xl border border-primary-100 bg-white p-6">
          {submitting && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-orange-700">
              <Loader2 size={22} className="mt-0.5 shrink-0 animate-spin" />
              <div>
                <p className="font-bold">Mengirim pembayaran.</p>
                <p className="text-sm">Mohon tunggu sebentar.</p>
              </div>
            </div>
          )}

          {!submitting && order.status === 'pending' && !awaiting && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-primary-800">
              <Clock size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Selesaikan pembayaran</p>
                <p className="text-sm">Pilih metode pembayaran, upload bukti bila ada, lalu kirim. Admin akan memverifikasi dan saldo suara masuk otomatis.</p>
              </div>
            </div>
          )}

          {!submitting && awaiting && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-orange-700">
              <Clock size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Menunggu verifikasi admin</p>
                <p className="text-sm">
                  Pembayaran {order.payment_method ? methodLabel[order.payment_method] : ''} kamu sedang diverifikasi. Saldo suara otomatis masuk setelah admin menyetujui.
                </p>
              </div>
            </div>
          )}

          {!submitting && order.status === 'paid' && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-green-50 p-4 text-green-700">
              <CheckCircle2 size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Pembayaran berhasil</p>
                <p className="text-sm">Pesanan sudah disetujui admin dan saldo suaramu sudah ditambahkan. Selamat voting!</p>
              </div>
            </div>
          )}

          {!submitting && order.status === 'rejected' && (
            <div className={`mb-5 flex items-start gap-3 rounded-2xl p-4 ${cancelled ? 'bg-slate-100 text-slate-700' : 'bg-red-50 text-red-700'}`}>
              <XCircle size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">{cancelled ? 'Pesanan dibatalkan' : 'Pesanan ditolak'}</p>
                <p className="text-sm">
                  {cancelled
                    ? 'Stok sudah dikembalikan. Silakan buat pesanan baru bila berubah pikiran.'
                    : order.reject_reason
                      ? `Alasan: ${order.reject_reason}`
                      : 'Silakan buat pesanan baru untuk mencoba lagi.'}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 border-b border-primary-100 pb-4">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
              <Ticket size={20} />
            </span>
            <div>
              <p className="font-bold text-primary-900">{order.kind === 'ticket' ? orderEventTitle(order) : 'Paket Kuota'}</p>
              <p className="text-xs text-slate-500">{formatDateTime(order.created_at)}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Jenis</dt>
              <dd className="font-semibold text-primary-900">{order.kind === 'ticket' ? 'Tiket Event' : 'Paket Kuota'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Jumlah</dt>
              <dd className="font-semibold text-primary-900">
                {order.kind === 'ticket' ? `${order.event_day_ids?.length ?? 0} hari` : `${order.quantity} paket`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Status</dt>
              <dd className="font-semibold text-primary-900">
                {order.status === 'paid' ? 'Lunas' : order.status === 'rejected' ? (cancelled ? 'Dibatalkan' : 'Ditolak') : awaiting ? 'Menunggu Verifikasi' : 'Belum dibayar'}
              </dd>
            </div>
            {order.payment_method && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Metode</dt>
                <dd className="font-semibold text-primary-900">{methodLabel[order.payment_method]}</dd>
              </div>
            )}
            {order.proof_url && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Bukti Bayar</dt>
                <dd>
                  <a href={order.proof_url} target="_blank" rel="noreferrer" className="font-semibold text-primary-700 underline">
                    Lihat bukti
                  </a>
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-primary-100 pt-3 text-base">
              <dt className="font-semibold text-slate-600">Total</dt>
              <dd className="font-extrabold text-orange-500">{formatCurrency(order.total_price)}</dd>
            </div>
          </dl>

          {!submitting && order.status === 'paid' && order.kind === 'ticket' && order.days.length > 0 && (
            <div className="mt-6 border-t border-primary-100 pt-5">
              <div className="mb-3 flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-primary-800">
                <ShieldCheck size={22} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold">E-Tiket kamu sudah siap</p>
                  <p className="text-sm">
                    Tunjukkan QR tiket ini ke pemantau tiket di lokasi pada hari H. Satu QR berlaku untuk satu hari.
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                {order.days.map((ticket) => (
                  <ETicketCard
                    key={ticket.event_day_id}
                    ticket={ticket}
                    eventTitle={orderEventTitle(order)}
                    buyerName={profile?.full_name ?? '-'}
                  />
                ))}
              </div>
            </div>
          )}

          {!submitting && order.status === 'pending' && !awaiting && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-primary-900">Metode Pembayaran</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('tunai')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${method === 'tunai' ? 'border-primary-500 bg-primary-50 text-primary-800' : 'border-primary-100 text-slate-600 hover:border-primary-300'}`}
                >
                  <Banknote size={18} /> Tunai
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('qris')}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${method === 'qris' ? 'border-primary-500 bg-primary-50 text-primary-800' : 'border-primary-100 text-slate-600 hover:border-primary-300'}`}
                >
                  <QrCode size={18} /> QRIS
                </button>
              </div>

              {method === 'qris' ? (
                <div className="mt-3 flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-primary-50 p-4 text-center">
                  <div className="grid h-32 w-32 place-items-center rounded-xl bg-white text-primary-700">
                    <QrCode size={80} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Scan QRIS lalu kirim pembayaran untuk diverifikasi admin.</p>
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 text-xs text-slate-500">
                  Bayar tunai di loket, lalu kirim pembayaran. Admin akan mengonfirmasi setelah dana diterima.
                </p>
              )}

              <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-primary-200 bg-primary-50/60 px-4 py-3 text-sm text-slate-600">
                <Upload size={18} className="shrink-0 text-primary-700" />
                <span className="min-w-0 flex-1 truncate">{proof ? proof.name : 'Upload bukti pembayaran (opsional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setProof(e.target.files?.[0] ?? null)}
                />
              </label>

              {payError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{payError}</p>}

              <button onClick={onSubmitPayment} disabled={submitting} className="btn-primary mt-3 w-full text-sm disabled:opacity-60">
                <Banknote size={16} /> Kirim Pembayaran
              </button>
              <button
                type="button"
                onClick={onCancelOrder}
                disabled={cancelling}
                className="mt-2 w-full rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
              >
                {cancelling ? 'Membatalkan...' : 'Batalkan Pesanan'}
              </button>
            </div>
          )}

          <div className="mt-6 flex gap-2">
            <Link to="/pesanan" className="btn-outline flex-1 text-sm">Pesanan Saya</Link>
            <Link to="/event" className="btn-primary flex-1 text-sm">Mulai Vote</Link>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center">
          <p className="font-semibold text-primary-900">Pesanan tidak ditemukan</p>
          <Link to="/pesanan" className="btn-primary mt-5 text-sm">Lihat Pesanan Saya</Link>
        </div>
      )}
    </PageShell>
  )
}
