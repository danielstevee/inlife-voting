import { ArrowRight, Crown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useContent } from '../../hooks/useContent'

export default function FeaturedCandidates() {
  const { events, candidates, loading } = useContent()
  const top = [...candidates].sort((a, b) => b.votes - a.votes).slice(0, 3)

  function eventTitle(eventId: string) {
    return events.find((e) => e.id === eventId)?.title ?? ''
  }

  return (
    <section className="bg-white py-20">
      <div className="container-page">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-kicker">Kandidat</span>
            <h2 className="text-3xl font-extrabold text-primary-900 sm:text-4xl">Kandidat paling banyak didukung</h2>
          </div>
          <Link to="/leaderboard" className="inline-flex items-center gap-2 font-semibold text-primary-700 hover:text-orange-500">
            Lihat semua <ArrowRight size={18} />
          </Link>
        </div>
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-3xl bg-primary-50" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {top.map((c, i) => (
              <div key={c.id} className="group overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-card transition hover:-translate-y-1">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary-700">
                    <Crown size={13} className="text-orange-500" /> #{i + 1}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-magenta-600">{eventTitle(c.eventId)}</p>
                  <h3 className="mt-1 text-lg font-bold text-primary-900">{c.name}</h3>
                  <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-600">
                    <TrendingUp size={16} className="text-orange-500" /> {c.votes.toLocaleString('id-ID')} suara
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
