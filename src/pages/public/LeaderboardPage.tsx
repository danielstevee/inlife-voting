import { Crown, Medal } from 'lucide-react'
import PageShell from '../../components/layout/PageShell'
import { useContent } from '../../hooks/useContent'
import type { Candidate, EventCategory, EventItem } from '../../types'
import { CATEGORY_LABEL } from '../../types'

const medal = ['text-orange-500', 'text-slate-400', 'text-amber-700']

function Ranking({ event, category, candidates }: { event: EventItem; category: EventCategory; candidates: Candidate[] }) {
  const list = candidates.filter((c) => c.eventId === event.id && c.category === category).sort((a, b) => b.votes - a.votes)
  const max = list[0]?.votes || 1
  return (
    <div className="rounded-2xl border border-primary-100 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-magenta-600">{CATEGORY_LABEL[category]}</h3>
      <div className="space-y-2">
        {list.map((c, i) => (
          <div key={c.id} className="flex items-center gap-3">
            <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${i < 3 ? 'bg-primary-50 ' + medal[i] : 'bg-slate-100 text-slate-500'}`}>
              {i === 0 ? <Crown size={15} /> : i < 3 ? <Medal size={15} /> : i + 1}
            </div>
            <img src={c.image} alt={c.name} className="h-9 w-9 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-primary-900">{c.name}</p>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-primary-50">
                <div className="h-full rounded-full bg-gradient-to-r from-primary-600 to-magenta-500" style={{ width: `${Math.round((c.votes / max) * 100)}%` }} />
              </div>
            </div>
            <span className="text-sm font-extrabold text-primary-800">{c.votes.toLocaleString('id-ID')}</span>
          </div>
        ))}
        {list.length === 0 && <p className="text-sm text-slate-400">Belum ada kandidat.</p>}
      </div>
    </div>
  )
}

export default function LeaderboardPage() {
  const { events, candidates, loading } = useContent()
  return (
    <PageShell title="Leaderboard" desc="Perolehan suara per event dan per kategori. Diperbarui setiap kali ada vote masuk.">
      {loading ? (
        <div className="h-56 animate-pulse rounded-3xl bg-primary-50" />
      ) : (
        <div className="space-y-10">
          {events.map((event) => (
            <section key={event.id}>
              <div className="mb-4 flex items-center gap-3 border-b-2 border-primary-100 pb-3">
                <img src={event.image} alt={event.title} className="h-10 w-10 rounded-xl object-cover" />
                <h2 className="text-lg font-extrabold text-primary-900 sm:text-xl">{event.title}</h2>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Ranking event={event} category="tim" candidates={candidates} />
                <Ranking event={event} category="peserta" candidates={candidates} />
              </div>
            </section>
          ))}
        </div>
      )}
    </PageShell>
  )
}
