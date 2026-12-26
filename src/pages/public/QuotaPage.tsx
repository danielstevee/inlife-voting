import { CheckCircle2, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'
import { fetchQuotaProducts } from '../../lib/api/content'
import { createQuotaOrder } from '../../lib/api/orders'
import { formatCurrency } from '../../lib/format'
import type { QuotaProduct } from '../../types'

export default function QuotaPage() {
 const { user } = useAuth()
 const navigate = useNavigate()
 const location = useLocation()
 const [products, setProducts] = useState<QuotaProduct[]>([])
 const [loading, setLoading] = useState(true)
 const [buying, setBuying] = useState<string | null>(null)
 const [error, setError] = useState<string | null>(null)

 useEffect(() => {
 let active = true
 fetchQuotaProducts()
 .then((rows) => {
 if (active) setProducts(rows)
 })
 .catch((err) => {
 if (active) setError(err instanceof Error ? err.message : 'Gagal memuat paket kuota')
 })
 .finally(() => {
 if (active) setLoading(false)
 })
 return () => {
 active = false
 }
 }, [])

 async function onBuy(productId: string) {
 if (!user) {
 navigate('/login', { state: { from: location } })
 return
 }

 setBuying(productId)
 setError(null)
 try {
 const orderId = await createQuotaOrder(productId, 1)
 navigate(`/checkout/${orderId}`)
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal membuat pesanan')
 } finally {
 setBuying(null)
 }
 }

 return (
 <PageShell title="Paket Kuota" desc="Top-up suara global yang bisa dipakai untuk voting di event mana pun.">
 <div className="mb-8">
 <h2 className="text-xl font-extrabold text-primary-900 sm:text-2xl">
 Pilih <span className="text-orange-500">paket kuotamu</span>
 </h2>
 <p className="mt-1 text-sm text-slate-500">Suara global tidak terikat event dan bisa dipakai kapan saja.</p>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 {loading ? (
 <div className="grid gap-5 md:grid-cols-3">
 {[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-primary-50" />)}
 </div>
 ) : (
 <div className="grid gap-5 md:grid-cols-3">
 {products.map((product) => (
 <article key={product.id} className="flex flex-col rounded-3xl border border-primary-100 bg-white p-6 ">
 <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
 <Wallet size={20} />
 </span>
 <h3 className="mt-4 text-lg font-extrabold text-primary-900">{product.name}</h3>
 <p className="mt-1 text-sm text-slate-500">{product.quota_amount} suara global</p>
 <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-600">
 <CheckCircle2 size={16} className="text-green-500" /> Bisa dipakai di semua event
 </div>
 <p className="mt-4 text-2xl font-extrabold text-orange-500">{formatCurrency(product.price)}</p>
 <button
 type="button"
 onClick={() => onBuy(product.id)}
 disabled={buying === product.id}
 className="btn-primary mt-5 w-full text-sm disabled:opacity-60"
 >
 {buying === product.id ? 'Memproses...' : user ? 'Beli Paket' : 'Masuk untuk Membeli'}
 </button>
 </article>
 ))}
 {products.length === 0 && (
 <p className="col-span-full rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center text-slate-500">
 Belum ada paket kuota.
 </p>
 )}
 </div>
 )}
 </PageShell>
 )
}
