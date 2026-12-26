import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createCandidate, deleteCandidate, listAdminEvents, updateCandidate } from '../../lib/api/admin'
import type { AdminEvent } from '../../lib/api/admin'
import { fetchCandidates } from '../../lib/api/content'
import type { Candidate, EventCategory } from '../../types'
import { CATEGORY_LABEL } from '../../types'

const inputClass = 'w-full rounded-xl border border-primary-100 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-400'

type CandidateForm = {
 id: string
 event_id: string
 category: EventCategory
 name: string
 team: string
 image: string
 bio: string
 votes: string
}

export default function AdminCandidatesPage() {
 const [events, setEvents] = useState<AdminEvent[]>([])
 const [candidates, setCandidates] = useState<Candidate[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [eventFilter, setEventFilter] = useState('all')
 const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all')
 const [form, setForm] = useState<CandidateForm | null>(null)
 const [editingId, setEditingId] = useState<string | null>(null)
 const [saving, setSaving] = useState(false)
 const [formError, setFormError] = useState<string | null>(null)

 const load = useCallback(async () => {
 try {
 const [nextEvents, nextCandidates] = await Promise.all([listAdminEvents(), fetchCandidates(true)])
 setEvents(nextEvents)
 setCandidates(nextCandidates)
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat data')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => {
 void load()
 }, [load])

 const eventTitle = useMemo(() => {
 const map = new Map<string, string>()
 events.forEach((event) => map.set(event.id, event.title))
 return map
 }, [events])

 const shown = candidates.filter(
 (c) => (eventFilter === 'all' || c.eventId === eventFilter) && (categoryFilter === 'all' || c.category === categoryFilter),
 )

 function openCreate() {
 setForm({
 id: '',
 event_id: events[0]?.id ?? '',
 category: 'tim',
 name: '',
 team: '',
 image: '',
 bio: '',
 votes: '0',
 })
 setEditingId(null)
 setFormError(null)
 }

 function openEdit(candidate: Candidate) {
 setForm({
 id: candidate.id,
 event_id: candidate.eventId,
 category: candidate.category,
 name: candidate.name,
 team: candidate.team ?? '',
 image: candidate.image,
 bio: candidate.bio ?? '',
 votes: String(candidate.votes),
 })
 setEditingId(candidate.id)
 setFormError(null)
 }

 async function onSave() {
 if (!form) return
 setFormError(null)
 if (!form.id.trim() || !form.event_id || !form.name.trim()) {
 setFormError('ID, event, dan nama wajib diisi.')
 return
 }
 setSaving(true)
 try {
 if (editingId) {
 await updateCandidate(editingId, {
 event_id: form.event_id,
 category: form.category,
 name: form.name.trim(),
 team: form.team.trim(),
 image: form.image.trim(),
 bio: form.bio.trim(),
 })
 } else {
 await createCandidate({
 id: form.id.trim(),
 event_id: form.event_id,
 category: form.category,
 name: form.name.trim(),
 team: form.team.trim(),
 image: form.image.trim(),
 bio: form.bio.trim(),
 votes: Number(form.votes) || 0,
 })
 }
 await load()
 setForm(null)
 setEditingId(null)
 } catch (err) {
 setFormError(err instanceof Error ? err.message : 'Gagal menyimpan kandidat')
 } finally {
 setSaving(false)
 }
 }

 async function onDelete(candidate: Candidate) {
 if (!window.confirm(`Hapus kandidat "${candidate.name}"?`)) return
 try {
 await deleteCandidate(candidate.id)
 await load()
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal menghapus kandidat')
 }
 }

 return (
 <div>
 <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
 <div>
 <h1 className="text-2xl font-extrabold text-primary-900">Kandidat</h1>
 <p className="mt-1 text-sm text-slate-500">Kelola tim dan peserta tiap event.</p>
 </div>
 <button onClick={openCreate} disabled={events.length === 0} className="btn-primary !px-5 !py-2.5 text-sm disabled:opacity-50">
 <Plus size={16} /> Tambah Kandidat
 </button>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 <div className="mb-4 flex flex-wrap gap-2">
 <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="rounded-xl border border-primary-100 bg-white px-3 py-2 text-sm outline-none focus:border-primary-400">
 <option value="all">Semua Event</option>
 {events.map((event) => (
 <option key={event.id} value={event.id}>{event.title}</option>
 ))}
 </select>
 <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as 'all' | EventCategory)} className="rounded-xl border border-primary-100 bg-white px-3 py-2 text-sm outline-none focus:border-primary-400">
 <option value="all">Semua Kategori</option>
 <option value="tim">Tim Terbaik</option>
 <option value="peserta">Peserta Terbaik</option>
 </select>
 </div>

 <div className="rounded-3xl border border-primary-100 bg-white ">
 {loading ? (
 <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
 ) : shown.length === 0 ? (
 <p className="py-16 text-center text-sm text-slate-500">Belum ada kandidat.</p>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full min-w-[760px] text-left text-sm">
 <thead>
 <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
 <th className="px-5 py-3 font-semibold">Kandidat</th>
 <th className="px-5 py-3 font-semibold">Event</th>
 <th className="px-5 py-3 font-semibold">Kategori</th>
 <th className="px-5 py-3 font-semibold">Suara</th>
 <th className="px-5 py-3 text-right font-semibold">Aksi</th>
 </tr>
 </thead>
 <tbody>
 {shown.map((candidate) => (
 <tr key={candidate.id} className="border-b border-primary-50 last:border-0">
 <td className="px-5 py-3">
 <div className="flex items-center gap-3">
 <img src={candidate.image} alt={candidate.name} className="h-10 w-10 rounded-lg object-cover" />
 <div>
 <p className="font-semibold text-primary-900">{candidate.name}</p>
 <p className="text-xs text-slate-500">{candidate.team || '-'} · {candidate.id}</p>
 </div>
 </div>
 </td>
 <td className="px-5 py-3 text-slate-600">{eventTitle.get(candidate.eventId) ?? candidate.eventId}</td>
 <td className="px-5 py-3">
 <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
 {CATEGORY_LABEL[candidate.category]}
 </span>
 </td>
 <td className="px-5 py-3 font-semibold text-primary-900">{candidate.votes.toLocaleString('id-ID')}</td>
 <td className="px-5 py-3">
 <div className="flex justify-end gap-1.5">
 <button onClick={() => openEdit(candidate)} className="rounded-full border border-primary-200 p-1.5 text-primary-700 hover:bg-primary-50" aria-label="edit">
 <Pencil size={14} />
 </button>
 <button onClick={() => onDelete(candidate)} className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50" aria-label="hapus">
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
 <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 " onClick={(e) => e.stopPropagation()}>
 <button onClick={() => setForm(null)} className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
 <X size={18} />
 </button>
 <h2 className="text-xl font-extrabold text-primary-900">{editingId ? 'Edit Kandidat' : 'Tambah Kandidat'}</h2>

 <div className="mt-4 grid gap-3 sm:grid-cols-2">
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">ID Kandidat</label>
 <input value={form.id} disabled={Boolean(editingId)} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="e4t1" className={`${inputClass} disabled:opacity-60`} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Event</label>
 <select value={form.event_id} onChange={(e) => setForm({ ...form, event_id: e.target.value })} className={inputClass}>
 {events.map((event) => (
 <option key={event.id} value={event.id}>{event.title}</option>
 ))}
 </select>
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Kategori</label>
 <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })} className={inputClass}>
 <option value="tim">Tim Terbaik</option>
 <option value="peserta">Peserta Terbaik</option>
 </select>
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Nama</label>
 <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
 </div>
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Tim / Asal</label>
 <input value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} className={inputClass} />
 </div>
 {!editingId && (
 <div>
 <label className="mb-1 block text-xs font-semibold text-primary-900">Suara Awal</label>
 <input type="number" min={0} value={form.votes} onChange={(e) => setForm({ ...form, votes: e.target.value })} className={inputClass} />
 </div>
 )}
 <div className="sm:col-span-2">
 <label className="mb-1 block text-xs font-semibold text-primary-900">URL Gambar</label>
 <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." className={inputClass} />
 </div>
 <div className="sm:col-span-2">
 <label className="mb-1 block text-xs font-semibold text-primary-900">Bio (opsional)</label>
 <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={2} className={inputClass} />
 </div>
 </div>

 {editingId && <p className="mt-2 text-xs text-slate-500">Jumlah suara saat ini: {form.votes} (tidak diubah dari form).</p>}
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
