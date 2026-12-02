import type { Candidate } from '../../types'
import CandidateCard from './CandidateCard'

export default function CandidateGrid({ candidates, showCategory, onVoted }: { candidates: Candidate[]; showCategory?: boolean; onVoted?: () => void }) {
  const ranked = [...candidates].sort((a, b) => b.votes - a.votes)
  if (ranked.length === 0) {
    return <p className="rounded-xl bg-primary-50 px-4 py-6 text-center text-sm text-slate-500">Belum ada kandidat di kategori ini.</p>
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {ranked.map((c, i) => (
        <CandidateCard key={c.id} candidate={c} rank={i} showCategory={showCategory} onVoted={onVoted} />
      ))}
    </div>
  )
}
