import { useMemo, useState } from 'react'
import EventSection from '../../components/event/EventSection'
import PageShell from '../../components/layout/PageShell'
import SearchInput from '../../components/ui/SearchInput'
import { useContent } from '../../hooks/useContent'

function matches(name: string, team: string | undefined, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return name.toLowerCase().includes(q) || (team ?? '').toLowerCase().includes(q)
}

export default function CandidatesPage() {
  const [filter, setFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const { events, candidates, loading, usingMock, reload } = useContent()

  const shownEvents = useMemo(() => {
    return events
      .filter((e) => filter === 'all' || e.id === filter)
      .filter((e) => candidates.some((c) => c.eventId === e.id && matches(c.name, c.team, query)))
  }, [events, candidates, filter, query])

  const totalMatches = useMemo(
    () => candidates.filter((c) => matches(c.name, c.team, query) && (filter === 'all' || c.eventId === filter)).length,
    [candidates, filter, query],
  )

  return (
    <PageShell title="Kandidat & Peserta" desc="Kandidat dari berbagai event. Tiap event punya kategori Tim Terbaik dan Peserta Terbaik. Dukung favoritmu dengan suara dari tiket event atau paket kuota.">
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-primary-900 sm:text-2xl">
          Cari <span className="text-orange-500">kandidat favoritmu</span>
        </h2>
        <p className="mt-1 text-sm text-slate-500">Temukan peserta atau tim dari berbagai event dengan cepat.</p>
        <div className="mt-3">
          <SearchInput value={query} onChange={setQuery} placeholder="Cari nama kandidat, tim, atau peserta..." />
        </div>
        {query.trim() && <span className="mt-2 block text-sm text-slate-500">{totalMatches} hasil untuk "{query.trim()}"</span>}
        {usingMock && <p className="mt-2 text-xs text-orange-600">Menampilkan data contoh (Supabase tidak tersedia).</p>}
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === 'all' ? 'bg-primary-700 text-white' : 'border border-primary-100 bg-white text-slate-600 hover:text-primary-700'}`}
        >
          Semua Event
        </button>
        {events.map((e) => (
          <button
            key={e.id}
            onClick={() => setFilter(e.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === e.id ? 'bg-primary-700 text-white' : 'border border-primary-100 bg-white text-slate-600 hover:text-primary-700'}`}
          >
            {e.title}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-6">
          {[0, 1].map((i) => <div key={i} className="h-56 animate-pulse rounded-3xl bg-primary-50" />)}
        </div>
      ) : shownEvents.length > 0 ? (
        <div className="space-y-14">
          {shownEvents.map((event) => (
            <EventSection key={event.id} event={event} candidates={candidates} query={query} onVoted={reload} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-primary-200 bg-white py-16 text-center">
          <p className="font-semibold text-primary-900">Kandidat tidak ditemukan</p>
          <p className="mt-1 text-sm text-slate-500">Coba kata kunci lain atau pilih event yang berbeda.</p>
        </div>
      )}
    </PageShell>
  )
}
