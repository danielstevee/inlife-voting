import { Ticket, Wallet, Vote } from 'lucide-react'

const steps = [
  { icon: Ticket, title: 'Beli Tiket Event', desc: 'Pilih hari event, bayar online. Setiap 1 hari = 1 suara Tim Terbaik + 1 suara Peserta Terbaik.' },
  { icon: Wallet, title: 'Atau Top-up Kuota', desc: 'Beli paket kuota untuk mendapat suara global yang bisa dipakai di event mana pun.' },
  { icon: Vote, title: 'Vote Peserta Favorit', desc: 'Salurkan suara ke peserta/tim terbaik dan pantau perolehan di leaderboard.' },
]

export default function HowItWorks() {
  return (
    <section className="container-page py-20" id="cara-kerja">
      <div className="mx-auto max-w-2xl text-center">
        <span className="section-kicker">Cara Kerja</span>
        <h2 className="text-3xl font-extrabold text-primary-900 sm:text-4xl">Tiga langkah untuk ikut voting</h2>
        <p className="mt-4 text-slate-600">Tanpa perlu hadir fisik. Beli tiket online seperti nonton bioskop, suara langsung masuk.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="group relative rounded-3xl border border-primary-100 bg-white p-7 shadow-card transition hover:-translate-y-1">
            <div className="absolute -top-4 left-7 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary-700 to-magenta-600 text-sm font-bold text-white">{i + 1}</div>
            <s.icon className="mb-5 h-10 w-10 text-orange-500" />
            <h3 className="mb-2 text-lg font-bold text-primary-900">{s.title}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
