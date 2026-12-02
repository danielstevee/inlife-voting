import { Trophy, Users } from 'lucide-react'
import type { Candidate, EventCategory } from '../../types'
import { CATEGORY_LABEL } from '../../types'
import CandidateGrid from '../candidate/CandidateGrid'

const icon = {
  tim: Users,
  peserta: Trophy,
}

export default function CategoryBlock({ category, candidates }: { category: EventCategory; candidates: Candidate[] }) {
  const Icon = icon[category]
  return (
    <div className="rounded-3xl border border-primary-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary-700 to-magenta-600 text-white">
          <Icon size={18} />
        </span>
        <div>
          <h3 className="text-lg font-bold text-primary-900">{CATEGORY_LABEL[category]}</h3>
          <p className="text-xs text-slate-500">{candidates.length} kandidat</p>
        </div>
      </div>
      <CandidateGrid candidates={candidates} />
    </div>
  )
}
