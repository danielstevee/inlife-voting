import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CandidateGrid from '../../components/candidate/CandidateGrid'
import CategoryTabs from '../../components/kategori/CategoryTabs'
import Layout from '../../components/layout/Layout'
import { candidatesByEvent, getEventBySlug } from '../../lib/mock'
import type { EventCategory } from '../../types'
import NotFoundPage from '../NotFoundPage'

export default function EventDetailPage() {
  const { slug } = useParams()
  const event = slug ? getEventBySlug(slug) : undefined
  const [category, setCategory] = useState<EventCategory>('tim')

  if (!event) return <NotFoundPage />

  return (
    <Layout>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-800 to-primary-700">
        <img src={event.image} alt={event.title} className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="container-page relative py-16">
          <Link to="/event" className="text-sm font-semibold text-primary-200 hover:text-white">← Semua Event</Link>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold text-white sm:text-4xl">{event.title}</h1>
          <p className="mt-3 inline-flex items-center gap-1.5 text-primary-100/90"><MapPin size={16} /> {event.location}</p>
          <p className="mt-3 max-w-2xl text-primary-100/85">{event.description}</p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-12 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-primary-900">Kandidat</h2>
            <CategoryTabs active={category} onChange={setCategory} />
          </div>
          <CandidateGrid candidates={candidatesByEvent(event.id, category)} />
        </div>

        <aside className="h-fit rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
          <h3 className="flex items-center gap-2 text-lg font-bold text-primary-900"><Ticket size={18} className="text-orange-500" /> Tiket Event</h3>
          <p className="mt-1 text-sm text-slate-500">Beli tiket per hari, tiap hari = 1 suara untuk event ini.</p>
          <div className="mt-4 space-y-2">
            {event.days.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-900"><CalendarDays size={14} /> {d.label}</p>
                  <p className="text-xs text-slate-500">{d.date}</p>
                </div>
                <span className="text-sm font-bold text-orange-500">Rp{d.price.toLocaleString('id-ID')}</span>
              </div>
            ))}
          </div>
          <Link to="/register" className="btn-primary mt-5 w-full text-sm"><Ticket size={16} /> Beli Tiket</Link>
        </aside>
      </section>
    </Layout>
  )
}
