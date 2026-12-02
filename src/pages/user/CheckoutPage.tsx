import { Banknote, CheckCircle2, Clock, Loader2, QrCode, Ticket, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { getOrderById, orderEventTitle, payOrderSimulated } from '../../lib/api/orders'
import type { OrderRow, PaymentMethod } from '../../lib/api/orders'
import { formatCurrency, formatDateTime } from '../../lib/format'

const methodLabel: Record<PaymentMethod, string> = {
  tunai: 'Tunai',
  qris: 'QRIS',
}

export default function CheckoutPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState<OrderRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('tunai')
  const [verifying, setVerifying] = useState(false)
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

  async function onPay() {
    if (!order) return
    setVerifying(true)
    setPayError(null)
    try {
      await payOrderSimulated(order.id, method)
      await new Promise((resolve) => setTimeout(resolve, 2000))
      const fresh = await getOrderById(order.id)
      setOrder(fresh)
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Pembayaran gagal')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <PageShell title="Detail Pesanan" desc="Ringkasan pesanan dan pembayaran (simulasi).">
      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
      ) : error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      ) : !order ? (
        <div className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center">
          <p className="font-semibold text-primary-900">Pesanan tidak ditemukan</p>
          <Link to="/pesanan" className="btn-primary mt-5 text-sm">Lihat Pesanan Saya</Link>
        </div>
      ) : (
        <div className="mx-auto max-w-xl rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
          {verifying && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-orange-700">
              <Loader2 size={22} className="mt-0.5 shrink-0 animate-spin" />
              <div>
                <p className="font-bold">Menunggu verifikasi admin…</p>
                <p className="text-sm">Pembayaran {methodLabel[method]} sedang diproses. Mohon tunggu sebentar.</p>
              </div>
            </div>
          )}

          {!verifying && order.status === 'pending' && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-primary-800">
              <Clock size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Selesaikan pembayaran</p>
                <p className="text-sm">Pilih metode pembayaran, lalu klik Bayar Sekarang. Saldo suara masuk otomatis setelah verifikasi.</p>
              </div>
            </div>
          )}
          {!verifying && order.status === 'paid' && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-green-50 p-4 text-green-700">
              <CheckCircle2 size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Pembayaran berhasil</p>
                <p className="text-sm">Suara kamu sudah ditambahkan. Selamat voting!</p>
              </div>
            </div>
          )}
          {!verifying && order.status === 'rejected' && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
              <XCircle size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Pesanan ditolak</p>
                <p className="text-sm">Silakan buat pesanan baru atau hubungi admin.</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 border-b border-primary-100 pb-4">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700"><Ticket size={20} /></span>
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
              <dd className="font-semibold text-primary-900">{order.kind === 'ticket' ? `${order.event_day_ids?.length ?? 0} hari` : `${order.quantity} paket`}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Status</dt>
              <dd className="font-semibold text-primary-900">{order.status === 'paid' ? 'Lunas' : order.status === 'pending' ? 'Belum dibayar' : 'Ditolak'}</dd>
            </div>
            {order.payment_method && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Metode</dt>
                <dd className="font-semibold text-primary-900">{methodLabel[order.payment_method]}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-primary-100 pt-3 text-base">
              <dt className="font-semibold text-slate-600">Total</dt>
              <dd className="font-extrabold text-orange-500">{formatCurrency(order.total_price)}</dd>
            </div>
          </dl>

          {!verifying && order.status === 'pending' && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-primary-900">Metode Pembayaran (dummy)</p>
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
                  <div className="grid h-32 w-32 place-items-center rounded-xl bg-white text-primary-700 shadow">
                    <QrCode size={80} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">QRIS dummy — scan tidak nyata, ini hanya simulasi.</p>
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 text-xs text-slate-500">Bayar tunai di loket (simulasi). Klik Bayar Sekarang untuk melanjutkan.</p>
              )}

              {payError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{payError}</p>}

              <button onClick={onPay} className="btn-primary mt-3 w-full text-sm">
                <Banknote size={16} /> Bayar Sekarang (Simulasi)
              </button>
            </div>
          )}

          <div className="mt-6 flex gap-2">
            <Link to="/pesanan" className="btn-outline flex-1 text-sm">Pesanan Saya</Link>
            <Link to="/kandidat" className="btn-primary flex-1 text-sm">Mulai Vote</Link>
          </div>
        </div>
      )}
    </PageShell>
  )
}
