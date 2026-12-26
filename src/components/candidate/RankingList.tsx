import { Crown, Medal } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Candidate, EventCategory, EventItem } from '../../types'
import { CATEGORY_LABEL } from '../../types'

const medal = ['text-orange-500', 'text-slate-400', 'text-amber-700']

export default function RankingList({
  event,
  category,
  candidates,
}: {
  event: EventItem
  category: EventCategory
  candidates: Candidate[]
}) {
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
              <Link to={`/kandidat/${c.id}`} className="block truncate text-sm font-bold text-primary-900 hover:text-primary-600">{c.name}</Link>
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
