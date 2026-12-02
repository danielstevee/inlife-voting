import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CTASection() {
  return (
    <section className="container-page py-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-primary-800 via-primary-700 to-magenta-600 px-8 py-14 text-center shadow-glow sm:px-16">
        <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-orange-400/30 blur-3xl" />
        <h2 className="relative text-3xl font-extrabold text-white sm:text-4xl">Siap menentukan pilihanmu?</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-primary-100/90">Beli tiket event atau top-up kuota sekarang, lalu dukung peserta terbaik sebelum voting ditutup.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/event" className="btn-primary text-base">Pilih Event <ArrowRight size={18} /></Link>
          <Link to="/register" className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10">Buat Akun</Link>
        </div>
      </div>
    </section>
  )
}
