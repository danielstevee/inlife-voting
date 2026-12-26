import { ArrowRight, CalendarDays, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import SearchInput from '../../components/ui/SearchInput'
import { useContent } from '../../hooks/useContent'

export default function EventListPage() {
  const [query, setQuery] = useState('')
  const { events, loading } = useContent()
  const q = query.trim().toLowerCase()
  const shown = events.filter((e) => !q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || e.description.toLowerCase().includes(q))

  return (
    <PageShell title="Event Voting" desc="Pilih event, lalu beli tiket per hari. Setiap tiket hari = 1 hak suara untuk event tersebut.">
      <div className="mb-8">
        <h2 className="text-xl font-extrabold text-primary-900 sm:text-2xl">
          Temukan <span className="text-orange-500">event favoritmu</span>
        </h2>
        <p className="mt-1 text-sm text-slate-500">Cari event berdasarkan nama atau lokasi.</p>
        <div className="mt-3">
          <SearchInput value={query} onChange={setQuery} placeholder="Cari event (nama atau lokasi)..." />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {[0, 1].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-primary-50" />)}
        </div>
      ) : shown.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {shown.map((e) => (
            <article key={e.id} className="flex flex-col overflow-hidden rounded-3xl border border-primary-100 bg-white">
              <img src={e.image} alt={e.title} className="h-48 w-full object-cover" />
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-bold text-primary-900">{e.title}</h2>
                <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin size={15} /> {e.location}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays size={15} /> {e.days.length} hari</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{e.description}</p>
                <div className="mt-4 grid gap-2">
                  {e.days.map((d) => (
                    <div key={d.id} className="flex items-center justify-between rounded-xl bg-primary-50 px-4 py-2.5">
                       <div>
                         <p className="text-sm font-semibold text-primary-900">{d.label}</p>
                         <p className="text-xs text-slate-500">{d.date}</p>
                         {d.stock != null && (
                           <p className="text-[11px] font-semibold text-primary-600">Sisa {d.stock} tiket</p>
                         )}
                       </div>
                      <span className="text-sm font-bold text-orange-500">Rp{d.price.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex gap-2">
                  <Link to={`/event/${e.slug}`} className="btn-primary flex-1 text-sm"><Ticket size={16} /> Beli Tiket</Link>
                  <Link to={`/event/${e.slug}`} className="btn-outline flex-1 text-sm">Lihat Kandidat <ArrowRight size={16} /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center">
          <p className="font-semibold text-primary-900">Event tidak ditemukan</p>
          <p className="mt-1 text-sm text-slate-500">Coba kata kunci lain.</p>
        </div>
      )}
    </PageShell>
  )
}
