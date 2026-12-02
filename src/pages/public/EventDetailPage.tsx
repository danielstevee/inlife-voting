import { CalendarDays, Check, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import CandidateGrid from '../../components/candidate/CandidateGrid'
import CategoryTabs from '../../components/kategori/CategoryTabs'
import Layout from '../../components/layout/Layout'
import { useAuth } from '../../context/AuthContext'
import { useContent } from '../../hooks/useContent'
import { createTicketOrder } from '../../lib/api/orders'
import { formatCurrency } from '../../lib/format'
import type { EventCategory } from '../../types'
import NotFoundPage from '../NotFoundPage'

export default function EventDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { events, candidates, loading, reload } = useContent()

  const event = events.find((e) => e.slug === slug)
  const [category, setCategory] = useState<EventCategory>('tim')
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (loading && !event) {
    return (
      <Layout>
        <div className="container-page py-20">
          <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
        </div>
      </Layout>
    )
  }

  if (!event) return <NotFoundPage />

  const eventCandidates = candidates.filter((c) => c.eventId === event.id && c.category === category)
  const total = event.days.filter((d) => selectedDays.includes(d.id)).reduce((sum, d) => sum + d.price, 0)

  function toggleDay(dayId: string) {
    setSelectedDays((prev) => (prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]))
  }

  async function onOrder() {
    if (!user) {
      navigate('/login', { state: { from: location, intent: 'event' } })
      return
    }
    if (selectedDays.length === 0) return
    setSubmitting(true)
    setError(null)
    try {
      const orderId = await createTicketOrder(event!.id, selectedDays)
      navigate(`/checkout/${orderId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pesanan')
    } finally {
      setSubmitting(false)
    }
  }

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
          <CandidateGrid candidates={eventCandidates} onVoted={reload} />
        </div>

        <aside className="h-fit rounded-3xl border border-primary-100 bg-white p-6 shadow-card lg:sticky lg:top-24">
          <h3 className="flex items-center gap-2 text-lg font-bold text-primary-900"><Ticket size={18} className="text-orange-500" /> Tiket Event</h3>
          <p className="mt-1 text-sm text-slate-500">Pilih hari yang ingin kamu hadiri. Tiap hari = 1 suara Tim Terbaik + 1 suara Peserta Terbaik.</p>

          <div className="mt-4 space-y-2">
            {event.days.map((d) => {
              const active = selectedDays.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${active ? 'border-primary-500 bg-primary-50' : 'border-primary-100 bg-white hover:border-primary-300'}`}
                >
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-900"><CalendarDays size={14} /> {d.label}</p>
                    <p className="text-xs text-slate-500">{d.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-orange-500">{formatCurrency(d.price)}</span>
                    <span className={`grid h-5 w-5 place-items-center rounded-full border ${active ? 'border-primary-600 bg-primary-600 text-white' : 'border-slate-300 text-transparent'}`}>
                      <Check size={13} />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-primary-100 pt-4">
            <span className="text-sm font-semibold text-slate-500">Total ({selectedDays.length} hari)</span>
            <span className="text-lg font-extrabold text-primary-900">{formatCurrency(total)}</span>
          </div>

          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button
            onClick={onOrder}
            disabled={selectedDays.length === 0 || submitting}
            className="btn-primary mt-4 w-full text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Ticket size={16} /> {submitting ? 'Memproses...' : user ? 'Pesan Tiket' : 'Masuk untuk Pesan'}
          </button>
          <p className="mt-2 text-center text-xs text-slate-400">Pembayaran dummy (Tunai/QRIS) tersedia di halaman checkout.</p>
        </aside>
      </section>
    </Layout>
  )
}
