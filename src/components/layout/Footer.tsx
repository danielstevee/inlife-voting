import { Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-primary-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3">
        <div>
          <div className="mb-4 flex items-center gap-2 font-extrabold text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-500 to-magenta-600"><Ticket size={18} /></span>
            <span className="text-xl">Vote<span className="text-orange-400">Arena</span></span>
          </div>
          <p className="text-sm leading-relaxed text-primary-200/80">Platform e-voting event. Beli tiket, dapat hak suara, dukung peserta terbaik favoritmu.</p>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Navigasi</h4>
          <div className="flex flex-col gap-2 text-sm text-primary-200/80">
            <Link to="/" className="hover:text-white">Beranda</Link>
            <Link to="/event" className="hover:text-white">Event</Link>
            <Link to="/kandidat" className="hover:text-white">Kandidat</Link>
            <Link to="/leaderboard" className="hover:text-white">Leaderboard</Link>
          </div>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Alur Voting</h4>
          <p className="text-sm leading-relaxed text-primary-200/80">Beli tiket event per hari untuk dapat suara event, atau beli paket kuota untuk suara global. Peserta tidak bisa beli tiket event-nya sendiri, tapi bisa beli kuota.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-primary-300/70">© 2026 VoteArena. All rights reserved.</div>
    </footer>
  )
}
