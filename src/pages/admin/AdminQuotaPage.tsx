import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createQuotaProduct, deleteQuotaProduct, updateQuotaProduct } from '../../lib/api/admin'
import { fetchQuotaProducts } from '../../lib/api/content'
import { formatCurrency } from '../../lib/format'
import type { QuotaProduct } from '../../types'

const inputClass = 'w-full rounded-xl border border-primary-100 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-400'

type QuotaForm = {
 id: string
 name: string
 price: string
 quota_amount: string
 stock: string
 is_active: boolean
}

export default function AdminQuotaPage() {
 const [products, setProducts] = useState<QuotaProduct[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [form, setForm] = useState<QuotaForm | null>(null)
 const [editingId, setEditingId] = useState<string | null>(null)
 const [saving, setSaving] = useState(false)
 const [formError, setFormError] = useState<string | null>(null)

 const load = useCallback(async () => {
 try {
 setProducts(await fetchQuotaProducts(true))
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat paket kuota')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => {
 void load()
 }, [load])

 function openCreate() {
 setForm({ id: '', name: '', price: '', quota_amount: '', stock: '50', is_active: true })
 setEditingId(null)
 setFormError(null)
 }

 function openEdit(product: QuotaProduct) {
 setForm({
 id: product.id,
 name: product.name,
 price: String(product.price),
 quota_amount: String(product.quota_amount),
 stock: product.stock == null ? '' : String(product.stock),
 is_active: product.is_active ?? true,
 })
 setEditingId(product.id)
 setFormError(null)
 }

 async function onSave() {
 if (!form) return
 setFormError(null)
 const price = Number(form.price)
 const amount = Number(form.quota_amount)
 const stock = form.stock.trim() === '' ? null : Number(form.stock)
 if (!form.id.trim() || !form.name.trim()) {
 setFormError('ID dan nama wajib diisi.')
 return
 }
 if (!Number.isInteger(price) || price < 0) {
 setFormError('Harga tidak valid.')
 return
 }
 if (!Number.isInteger(amount) || amount < 1) {
 setFormError('Jumlah kuota minimal 1.')
 return
 }
 if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
 setFormError('Stok harus bilangan bulat ≥ 0 atau kosongkan untuk tanpa batas.')
 return
 }
 setSaving(true)
 try {
 if (editingId) {
 await updateQuotaProduct(editingId, { name: form.name.trim(), price, quota_amount: amount, stock, is_active: form.is_active })
 } else {
 await createQuotaProduct({ id: form.id.trim(), name: form.name.trim(), price, quota_amount: amount, stock, is_active: form.is_active })
 }
 await load()
 setForm(null)
 setEditingId(null)
 } catch (err) {
 setFormError(err instanceof Error ? err.message : 'Gagal menyimpan paket kuota')
 } finally {
 setSaving(false)
 }
 }

 async function onDelete(product: QuotaProduct) {
 if (!window.confirm(`Hapus paket "${product.name}"?`)) return
 try {
 await deleteQuotaProduct(product.id)
 await load()
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal menghapus paket kuota')
 }
 }

 return (
 <div>
 <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
 <div>
 <h1 className="text-2xl font-extrabold text-primary-900">Paket Kuota</h1>
 <p className="mt-1 text-sm text-slate-500">Kelola paket suara global yang bisa dibeli pengguna.</p>
 </div>
 <button onClick={openCreate} className="btn-primary !px-5 !py-2.5 text-sm">
 <Plus size={16} /> Tambah Paket
 </button>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 <div className="rounded-3xl border border-primary-100 bg-white ">
 {loading ? (
 <div className="h-40 animate-pulse rounded-3xl bg-primary-50" />
 ) : products.length === 0 ? (
 <p className="py-16 text-center text-sm text-slate-500">Belum ada paket kuota.</p>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full min-w-[680px] text-left text-sm">
 <thead>
 <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
 <th className="px-5 py-3 font-semibold">ID</th>
 <th className="px-5 py-3 font-semibold">Nama</th>
 <th className="px-5 py-3 font-semibold">Harga</th>
 <th className="px-5 py-3 font-semibold">Kuota</th>
 <th className="px-5 py-3 font-semibold">Stok</th>
 <th className="px-5 py-3 font-semibold">Status</th>
 <th className="px-5 py-3 text-right font-semibold">Aksi</th>
 </tr>
 </thead>
 <tbody>
 {products.map((product) => (
 <tr key={product.id} className="border-b border-primary-50 last:border-0">
 <td className="px-5 py-3 font-semibold text-primary-900">{product.id}</td>
 <td className="px-5 py-3 text-primary-900">{product.name}</td>
 <td className="px-5 py-3 font-semibold text-orange-500">{formatCurrency(product.price)}</td>
 <td className="px-5 py-3 text-slate-600">{product.quota_amount} suara</td>
 <td className="px-5 py-3 text-slate-600">{product.stock == null ? 'Tanpa batas' : product.stock}</td>
 <td className="px-5 py-3">
 <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${product.is_active === false ? 'bg-slate-100 text-slate-500' : 'bg-green-50 text-green-700'}`}>
 {product.is_active === false ? 'Nonaktif' : 'Aktif'}
 </span>
 </td>
 <td className="px-5 py-3">
 <div className="flex justify-end gap-1.5">
 <button onClick={() => openEdit(product)} className="rounded-full border border-primary-200 p-1.5 text-primary-700 hover:bg-primary-50" aria-label="edit">
 <Pencil size={14} />
 </button>
 <button onClick={() => onDelete(product)} className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50" aria-label="hapus">
 <Trash2 size={14} />
 </button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </div>

 {form && (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm" onClick={() => setForm(null)}>
 <div className="relative w-full max-w-md rounded-3xl bg-white p-6 " onClick={(e) => e.stopPropagation()}>
 <button onClick={() => setForm(null)} className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
 <X size={18} />
 </button>
 <h2 className="text-xl font-extrabold text-primary-900">{editingId ? 'Edit Paket Kuota' : 'Tambah Paket Kuota'}</h2>

 <div className="mt-4 space-y-3">
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">ID Paket</label>
 <input value={form.id} disabled={Boolean(editingId)} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="q50" className={`${inputClass} disabled:opacity-60`} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Nama</label>
 <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Paket Kuota 50" className={inputClass} />
 </div>
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Harga (Rp)</label>
 <input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Jumlah Suara</label>
 <input type="number" min={1} value={form.quota_amount} onChange={(e) => setForm({ ...form, quota_amount: e.target.value })} className={inputClass} />
 </div>
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Stok (kosongkan = tanpa batas)</label>
 <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Tanpa batas" className={inputClass} />
 </div>
 <label className="flex items-center gap-2 text-sm font-semibold text-primary-900">
 <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded border-primary-200" />
 Aktif (bisa dibeli)
 </label>
 </div>

 {formError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}

 <div className="mt-5 flex gap-2">
 <button onClick={onSave} disabled={saving} className="btn-primary flex-1 text-sm disabled:opacity-60">
 {saving ? 'Menyimpan...' : 'Simpan'}
 </button>
 <button onClick={() => setForm(null)} className="btn-outline flex-1 text-sm">Batal</button>
 </div>
 </div>
 </div>
 )}
 </div>
 )
}
