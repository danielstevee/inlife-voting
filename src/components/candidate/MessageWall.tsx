import { Loader2, MessageCircle, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { deleteMessage, fetchMessages } from '../../lib/api/messages'
import { formatDateTime } from '../../lib/format'
import type { VoteMessage } from '../../types'

export default function MessageWall({ candidateId, refreshKey = 0 }: { candidateId: string; refreshKey?: number }) {
 const { user, profile } = useAuth()
 const [messages, setMessages] = useState<VoteMessage[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [busyId, setBusyId] = useState<number | null>(null)

 const load = useCallback(async () => {
 setError(null)
 try {
 const rows = await fetchMessages(candidateId)
 setMessages(rows)
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat pesan dukungan')
 } finally {
 setLoading(false)
 }
 }, [candidateId])

 useEffect(() => {
 setLoading(true)
 void load()
 }, [load, refreshKey])

 async function onDelete(id: number) {
 setBusyId(id)
 setError(null)
 try {
 await deleteMessage(id)
 setMessages((prev) => prev.filter((m) => m.id !== id))
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal menghapus pesan')
 } finally {
 setBusyId(null)
 }
 }

 return (
 <section className="rounded-3xl border border-primary-100 bg-white p-4 sm:p-6">
 <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary-100 pb-4">
 <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-900">
 <MessageCircle size={18} className="text-orange-500" /> Dukungan & Semangat
 </h2>
 <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">{messages.length} pesan</span>
 </div>

 {loading ? (
 <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
 <Loader2 size={16} className="animate-spin" /> Memuat pesan...
 </div>
 ) : error ? (
 <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
 ) : messages.length === 0 ? (
 <div className="mt-6 rounded-2xl border border-dashed border-primary-200 bg-primary-50/40 px-4 py-10 text-center">
 <MessageCircle className="mx-auto text-primary-300" size={32} />
 <p className="mt-3 font-semibold text-primary-900">Belum ada dukungan.</p>
 <p className="mt-1 text-sm text-slate-500">Jadilah yang pertama memberi semangat lewat vote!</p>
 </div>
 ) : (
 <ul className="mt-4 space-y-3">
 {messages.map((m) => {
 const name = m.is_anonymous ? 'Anonim' : m.display_name || 'Pengunjung'
 const canDelete = Boolean(user && (m.user_id === user.id || profile?.role === 'admin'))
 return (
 <li key={m.id} className="flex gap-3 rounded-2xl border border-primary-100 bg-slate-50/60 p-4">
 <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary-700 to-magenta-600 text-sm font-extrabold text-white">
 {m.is_anonymous ? '?' : name.charAt(0).toUpperCase()}
 </span>
 <div className="min-w-0 flex-1">
 <div className="flex items-start justify-between gap-2">
 <div>
 <p className="text-sm font-bold text-primary-900">{name}</p>
 <p className="text-[11px] text-slate-400">{formatDateTime(m.created_at)}</p>
 </div>
 {canDelete && (
 <button
 type="button"
 onClick={() => onDelete(m.id)}
 disabled={busyId === m.id}
 className="rounded-full p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
 aria-label="hapus pesan"
 >
 {busyId === m.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
 </button>
 )}
 </div>
 <p className="mt-1 break-words text-sm text-slate-700">{m.message}</p>
 </div>
 </li>
 )
 })}
 </ul>
 )}
 </section>
 )
}
