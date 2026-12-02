import { Crown, TrendingUp, Vote } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { Candidate } from '../../types'
import { CATEGORY_LABEL } from '../../types'
import VoteModal from '../voting/VoteModal'

export default function CandidateCard({
  candidate,
  rank,
  showCategory,
  onVoted,
}: {
  candidate: Candidate
  rank?: number
  showCategory?: boolean
  onVoted?: () => void
}) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  function onVoteClick() {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    setOpen(true)
  }

  return (
    <div className="group overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-card transition hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden">
        <img src={candidate.image} alt={candidate.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        {rank !== undefined && rank < 3 && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-primary-700">
            <Crown size={12} className="text-orange-500" /> #{rank + 1}
          </span>
        )}
        {showCategory && (
          <span className="absolute right-3 top-3 rounded-full bg-primary-800/85 px-2.5 py-1 text-[11px] font-semibold text-white">
            {CATEGORY_LABEL[candidate.category]}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-magenta-600">{candidate.team}</p>
        <h3 className="mt-0.5 truncate font-bold text-primary-900">{candidate.name}</h3>
        <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-slate-500">
          <TrendingUp size={15} className="text-orange-500" /> {candidate.votes.toLocaleString('id-ID')}
        </div>
        <button type="button" onClick={onVoteClick} className="btn-primary mt-3 w-full !px-4 !py-2 text-sm">
          <Vote size={15} /> Vote
        </button>
      </div>

      {open && <VoteModal candidate={candidate} onClose={() => setOpen(false)} onVoted={onVoted} />}
    </div>
  )
}
