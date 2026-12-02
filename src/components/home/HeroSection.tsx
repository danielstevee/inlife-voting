import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-800 to-primary-700">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-magenta-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
      <div className="container-page relative grid gap-10 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
        <div>
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20">
            <Sparkles size={15} className="text-orange-400" /> Event Voting 2026
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Dukung peserta terbaik,<br />
            <span className="bg-gradient-to-r from-magenta-400 to-orange-400 bg-clip-text text-transparent">suaramu dari tiketmu.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-primary-100/90">
            Beli tiket event per hari dan langsung dapat hak suara, atau top-up paket kuota untuk voting global. Pilih, dukung, dan lihat hasilnya secara langsung.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/event" className="btn-primary text-base">
              Beli Tiket &amp; Vote <ArrowRight size={18} />
            </Link>
            <Link to="/kandidat" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
              Lihat Kandidat
            </Link>
          </div>
          <div className="mt-10 flex gap-8">
            {[['3 Hari', 'Durasi Event'], ['1 Tiket', '1 Suara'], ['Real-time', 'Leaderboard']].map(([a, b]) => (
              <div key={b}>
                <div className="text-2xl font-extrabold text-white">{a}</div>
                <div className="text-sm text-primary-200/80">{b}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-magenta-600/40 to-orange-500/40 blur-2xl" />
          <img src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80" alt="Peserta event" className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-2xl ring-1 ring-white/20" />
        </div>
      </div>
    </section>
  )
}
