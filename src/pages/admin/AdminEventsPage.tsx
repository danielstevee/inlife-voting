import { CalendarDays, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
 createEvent,
 createEventDay,
 deleteEvent,
 deleteEventDay,
 listAdminEvents,
 updateEvent,
 updateEventDay,
} from '../../lib/api/admin'
import type { AdminEvent, EventInput } from '../../lib/api/admin'
import { formatCurrency } from '../../lib/format'
import type { EventDay } from '../../types'

const emptyForm: EventInput = {
 id: '',
 slug: '',
 title: '',
 location: '',
 image: '',
 description: '',
 is_active: true,
}

const inputClass = 'w-full rounded-xl border border-primary-100 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-400'

export default function AdminEventsPage() {
 const [events, setEvents] = useState<AdminEvent[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [form, setForm] = useState<EventInput | null>(null)
 const [editingId, setEditingId] = useState<string | null>(null)
 const [saving, setSaving] = useState(false)
 const [formError, setFormError] = useState<string | null>(null)
 const [openDaysId, setOpenDaysId] = useState<string | null>(null)

 const load = useCallback(async () => {
 try {
 setEvents(await listAdminEvents())
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat event')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => {
 void load()
 }, [load])

 function openCreate() {
 setForm({ ...emptyForm })
 setEditingId(null)
 setFormError(null)
 }

 function openEdit(event: AdminEvent) {
 setForm({
 id: event.id,
 slug: event.slug,
 title: event.title,
 location: event.location,
 image: event.image,
 description: event.description,
 is_active: event.is_active,
 })
 setEditingId(event.id)
 setFormError(null)
 }

 async function onSaveForm() {
 if (!form) return
 setFormError(null)
 if (!form.id.trim() || !form.slug.trim() || !form.title.trim()) {
 setFormError('ID, slug, dan judul wajib diisi.')
 return
 }
 setSaving(true)
 try {
 if (editingId) {
 const { id: _id, ...rest } = form
 await updateEvent(editingId, rest)
 } else {
 await createEvent({ ...form, id: form.id.trim(), slug: form.slug.trim() })
 }
 await load()
 setForm(null)
 setEditingId(null)
 } catch (err) {
 setFormError(err instanceof Error ? err.message : 'Gagal menyimpan event')
 } finally {
 setSaving(false)
 }
 }

 async function onDeleteEvent(event: AdminEvent) {
 if (!window.confirm(`Hapus event "${event.title}"? Semua hari & kandidatnya ikut terhapus.`)) return
 try {
 await deleteEvent(event.id)
 await load()
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal menghapus event')
 }
 }

 return (
 <div>
 <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
 <div>
 <h1 className="text-2xl font-extrabold text-primary-900">Event & Hari</h1>
 <p className="mt-1 text-sm text-slate-500">Kelola event voting dan hari tiketnya.</p>
 </div>
 <button onClick={openCreate} className="btn-primary !px-5 !py-2.5 text-sm">
 <Plus size={16} /> Tambah Event
 </button>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 {loading ? (
 <div className="space-y-3">
 {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-primary-50" />)}
 </div>
 ) : events.length === 0 ? (
 <p className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center text-sm text-slate-500">Belum ada event.</p>
 ) : (
 <div className="space-y-3">
 {events.map((event) => (
 <div key={event.id} className="rounded-2xl border border-primary-100 bg-white ">
 <div className="flex flex-wrap items-center gap-4 p-4">
 <img src={event.image} alt={event.title} className="h-16 w-24 rounded-xl object-cover" />
 <div className="min-w-0 flex-1">
 <div className="flex flex-wrap items-center gap-2">
 <p className="font-bold text-primary-900">{event.title}</p>
 <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${event.is_active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
 {event.is_active ? 'Aktif' : 'Nonaktif'}
 </span>
 </div>
 <p className="text-xs text-slate-500">ID: {event.id} · /event/{event.slug} · {event.location}</p>
 <p className="text-xs text-slate-500">{event.days.length} hari tiket</p>
 </div>
 <div className="flex flex-wrap gap-2">
 <button
 onClick={() => setOpenDaysId(openDaysId === event.id ? null : event.id)}
 className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50"
 >
 <CalendarDays size={14} /> Hari ({event.days.length})
 </button>
 <button
 onClick={() => openEdit(event)}
 className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50"
 >
 <Pencil size={14} /> Edit
 </button>
 <button
 onClick={() => onDeleteEvent(event)}
 className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
 >
 <Trash2 size={14} /> Hapus
 </button>
 </div>
 </div>

 {openDaysId === event.id && (
 <div className="border-t border-primary-100 p-4">
 <DayManager event={event} onChanged={load} />
 </div>
 )}
 </div>
 ))}
 </div>
 )}

 {form && (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm" onClick={() => setForm(null)}>
 <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 " onClick={(e) => e.stopPropagation()}>
 <button onClick={() => setForm(null)} className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
 <X size={18} />
 </button>
 <h2 className="text-xl font-extrabold text-primary-900">{editingId ? 'Edit Event' : 'Tambah Event'}</h2>

 <div className="mt-4 grid gap-3 sm:grid-cols-2">
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">ID Event</label>
 <input value={form.id} disabled={Boolean(editingId)} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="e4" className={`${inputClass} disabled:opacity-60`} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Slug</label>
 <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="lomba-tari" className={inputClass} />
 </div>
 <div className="sm:col-span-2">
 <label className="mb-1 block text-xs font-semibold text-primary-900">Judul</label>
 <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Lokasi</label>
 <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">URL Gambar</label>
 <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." className={inputClass} />
 </div>
 <div className="sm:col-span-2">
 <label className="mb-1 block text-xs font-semibold text-primary-900">Deskripsi</label>
 <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass} />
 </div>
 <label className="flex items-center gap-2 text-sm font-semibold text-primary-900 sm:col-span-2">
 <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded border-primary-200" />
 Aktif (tampil di situs)
 </label>
 </div>

 {formError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}

 <div className="mt-5 flex gap-2">
 <button onClick={onSaveForm} disabled={saving} className="btn-primary flex-1 text-sm disabled:opacity-60">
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

function DayManager({ event, onChanged }: { event: AdminEvent; onChanged: () => Promise<void> }) {
 const nextDayId = `${event.id}d${event.days.length + 1}`
 const [newId, setNewId] = useState(nextDayId)
 const [label, setLabel] = useState('')
 const [date, setDate] = useState('')
 const [price, setPrice] = useState('')
 const [stock, setStock] = useState('50')
 const [adding, setAdding] = useState(false)
 const [error, setError] = useState<string | null>(null)

 useEffect(() => {
 setNewId(`${event.id}d${event.days.length + 1}`)
 }, [event.id, event.days.length])

 async function onAdd() {
 setError(null)
 if (!newId.trim() || !label.trim()) {
 setError('ID dan label hari wajib diisi.')
 return
 }
 const stockValue = stock.trim() === '' ? null : Number(stock)
 if (stockValue !== null && (!Number.isInteger(stockValue) || stockValue < 0)) {
 setError('Stok harus bilangan bulat ≥ 0 atau kosongkan untuk tanpa batas.')
 return
 }
 setAdding(true)
 try {
 await createEventDay({
 id: newId.trim(),
 event_id: event.id,
 label: label.trim(),
 date: date.trim(),
 price: Number(price) || 0,
 stock: stockValue,
 })
 setLabel('')
 setDate('')
 setPrice('')
 setStock('50')
 await onChanged()
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal menambah hari')
 } finally {
 setAdding(false)
 }
 }

 return (
 <div>
 <p className="mb-2 text-sm font-bold text-primary-900">Hari Tiket — {event.title}</p>

 {event.days.length === 0 ? (
 <p className="mb-3 rounded-xl bg-primary-50 px-4 py-3 text-xs text-slate-500">Belum ada hari tiket.</p>
 ) : (
 <div className="mb-3 space-y-2">
 {event.days.map((day) => (
 <DayRow key={day.id} day={day} onChanged={onChanged} onError={setError} />
 ))}
 </div>
 )}

 <div className="grid gap-2 rounded-2xl border border-dashed border-primary-200 bg-primary-50/50 p-3 sm:grid-cols-[90px_1fr_130px_110px_90px_auto]">
 <input value={newId} onChange={(e) => setNewId(e.target.value)} placeholder="ID" className={inputClass} />
 <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (Hari 1 - ...)" className={inputClass} />
 <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Tanggal (1 Nov 2026)" className={inputClass} />
 <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Harga" className={inputClass} />
 <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stok" className={inputClass} />
 <button onClick={onAdd} disabled={adding} className="btn-primary !px-4 !py-2 text-xs disabled:opacity-60">
 <Plus size={14} /> Tambah
 </button>
 </div>

 {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
 </div>
 )
}

function DayRow({
 day,
 onChanged,
 onError,
}: {
 day: EventDay
 onChanged: () => Promise<void>
 onError: (message: string | null) => void
}) {
 const [label, setLabel] = useState(day.label)
 const [date, setDate] = useState(day.date)
 const [price, setPrice] = useState(String(day.price))
 const [stock, setStock] = useState(day.stock == null ? '' : String(day.stock))
 const [busy, setBusy] = useState(false)
 const dirty =
 label !== day.label ||
 date !== day.date ||
 price !== String(day.price) ||
 stock !== (day.stock == null ? '' : String(day.stock))

 async function onSave() {
 const stockValue = stock.trim() === '' ? null : Number(stock)
 if (stockValue !== null && (!Number.isInteger(stockValue) || stockValue < 0)) {
 onError('Stok harus bilangan bulat ≥ 0 atau kosongkan untuk tanpa batas.')
 return
 }
 setBusy(true)
 onError(null)
 try {
 await updateEventDay(day.id, { label, date, price: Number(price) || 0, stock: stockValue })
 await onChanged()
 } catch (err) {
 onError(err instanceof Error ? err.message : 'Gagal menyimpan hari')
 } finally {
 setBusy(false)
 }
 }

 async function onDelete() {
 if (!window.confirm(`Hapus hari "${day.label}"?`)) return
 setBusy(true)
 onError(null)
 try {
 await deleteEventDay(day.id)
 await onChanged()
 } catch (err) {
 onError(err instanceof Error ? err.message : 'Gagal menghapus hari')
 } finally {
 setBusy(false)
 }
 }

 return (
 <div className="grid items-center gap-2 sm:grid-cols-[90px_1fr_130px_110px_90px_auto]">
 <span className="rounded-lg bg-primary-50 px-2 py-1.5 text-xs font-semibold text-primary-700">{day.id}</span>
 <input value={label} onChange={(e) => setLabel(e.target.value)} className={inputClass} />
 <input value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
 <div className="flex items-center gap-1">
 <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
 </div>
 <input
 type="number"
 min={0}
 value={stock}
 onChange={(e) => setStock(e.target.value)}
 placeholder="Tanpa batas"
 title="Sisa stok (kosongkan = tanpa batas)"
 className={inputClass}
 />
 <div className="flex items-center gap-1.5">
 <span className="hidden text-xs text-slate-400 sm:inline">{formatCurrency(Number(price) || 0)}</span>
 <button onClick={onSave} disabled={busy || !dirty} className="rounded-full bg-primary-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-800 disabled:opacity-40">
 Simpan
 </button>
 <button onClick={onDelete} disabled={busy} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40">
 <Trash2 size={13} />
 </button>
 </div>
 </div>
 )
}
