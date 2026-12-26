import { ArrowLeft, TrendingUp, Vote } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import MessageWall from '../../components/candidate/MessageWall'
import Layout from '../../components/layout/Layout'
import VoteModal from '../../components/voting/VoteModal'
import { useAuth } from '../../context/AuthContext'
import { useContent } from '../../hooks/useContent'
import { CATEGORY_LABEL } from '../../types'
import NotFoundPage from '../NotFoundPage'

export default function CandidateDetailPage() {
 const { id } = useParams()
 const navigate = useNavigate()
 const location = useLocation()
 const { user } = useAuth()
 const { candidates, loading, reload } = useContent()
 const [open, setOpen] = useState(false)
 const [refreshKey, setRefreshKey] = useState(0)

 const candidate = candidates.find((c) => c.id === id)

 if (loading && !candidate) {
 return (
 <Layout>
 <div className="container-page py-20">
 <div className="h-72 animate-pulse rounded-3xl bg-primary-50" />
 </div>
 </Layout>
 )
 }

 if (!candidate) return <NotFoundPage />

 function onVoteClick() {
 if (!user) {
 navigate('/login', { state: { from: location } })
 return
 }
 setOpen(true)
 }

 function onVoted() {
 reload()
 setRefreshKey((k) => k + 1)
 }

 return (
 <Layout>
 <section className="container-page py-6 sm:py-10">
 <Link to="/event" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-orange-500">
 <ArrowLeft size={16} /> Kembali ke Event
 </Link>

 <div className="mt-4 grid gap-6 lg:grid-cols-[380px_1fr] lg:gap-8">
 <div className="overflow-hidden rounded-3xl border border-primary-100 bg-white ">
 <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden sm:aspect-square lg:aspect-square">
 <img src={candidate.image} alt={candidate.name} className="h-full w-full object-cover" />
 <span className="absolute left-4 top-4 inline-flex rounded-full bg-primary-800/90 px-3 py-1 text-[11px] font-semibold text-white">
 {CATEGORY_LABEL[candidate.category]}
 </span>
 </div>
 <div className="p-5 sm:p-6">
 <p className="text-xs font-semibold uppercase tracking-wide text-magenta-600">{candidate.team || 'Kandidat'}</p>
 <h1 className="mt-1 text-2xl font-extrabold text-primary-900">{candidate.name}</h1>
 {candidate.bio && <p className="mt-3 text-sm text-slate-600">{candidate.bio}</p>}
 <div className="mt-4 flex items-center gap-2 rounded-2xl bg-primary-50 px-4 py-3">
 <TrendingUp size={18} className="text-orange-500" />
 <span className="text-xl font-extrabold text-primary-900">{candidate.votes.toLocaleString('id-ID')}</span>
 <span className="text-sm text-slate-500">suara saat ini</span>
 </div>
 <button type="button" onClick={onVoteClick} className="btn-primary mt-4 w-full">
 <Vote size={16} /> Vote Kandidat Ini
 </button>
 </div>
 </div>

 <div className="min-w-0 space-y-5 sm:space-y-6">
 <div className="rounded-3xl border border-primary-100 bg-gradient-to-br from-primary-950 to-primary-700 p-5 text-white sm:p-6">
 <h2 className="text-lg font-extrabold">Dukung {candidate.name}!</h2>
 <p className="mt-1 text-sm text-primary-100/85">
 Kirim suara dan tulis pesan semangat. Kamu bisa menampilkan namamu atau memilih anonim.
 </p>
 </div>
 <MessageWall candidateId={candidate.id} refreshKey={refreshKey} />
 </div>
 </div>
 </section>

 {open && <VoteModal candidate={candidate} onClose={() => setOpen(false)} onVoted={onVoted} />}
 </Layout>
 )
}
