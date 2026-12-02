import { ArrowRight, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Candidate, EventCategory, EventItem } from '../../types'
import CandidateGrid from '../candidate/CandidateGrid'
import CategoryTabs from '../kategori/CategoryTabs'

function matches(candidate: Candidate, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return candidate.name.toLowerCase().includes(q) || (candidate.team ?? '').toLowerCase().includes(q)
}

export default function EventSection({ event, candidates, query = '', onVoted }: { event: EventItem; candidates: Candidate[]; query?: string; onVoted?: () => void }) {
  const [category, setCategory] = useState<EventCategory>('tim')
  const searching = query.trim().length > 0

  const eventCandidates = candidates.filter((c) => c.eventId === event.id && matches(c, query))
  const filtered = searching ? eventCandidates : eventCandidates.filter((c) => c.category === category)

  if (searching && eventCandidates.length === 0) return null

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-primary-100 pb-4">
        <div className="flex items-center gap-4">
          <img src={event.image} alt={event.title} className="h-14 w-14 rounded-2xl object-cover" />
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-magenta-600">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Event
            </div>
            <h2 className="text-xl font-extrabold text-primary-900 sm:text-2xl">{event.title}</h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} /> {event.location}</p>
          </div>
        </div>
        <Link to={`/event/${event.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-orange-500">
          Detail event <ArrowRight size={16} />
        </Link>
      </div>

      {searching ? (
        <>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-primary-800">Hasil pencarian</span>
            <span className="text-sm text-slate-500">{filtered.length} kandidat</span>
          </div>
          <CandidateGrid candidates={filtered} showCategory onVoted={onVoted} />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CategoryTabs active={category} onChange={setCategory} />
            <span className="text-sm text-slate-500">{filtered.length} kandidat</span>
          </div>
          <CandidateGrid candidates={filtered} onVoted={onVoted} />
        </>
      )}
    </section>
  )
}
