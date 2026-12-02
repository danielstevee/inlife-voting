import { CheckCircle2, Minus, Plus, Ticket, Vote, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { castVote } from '../../lib/api/votes'
import { eventBalanceFor, getMyBalances } from '../../lib/api/wallet'
import type { MyBalances } from '../../lib/api/wallet'
import type { Candidate } from '../../types'

export default function VoteModal({
  candidate,
  onClose,
  onVoted,
}: {
  candidate: Candidate
  onClose: () => void
  onVoted?: () => void
}) {
  const { user } = useAuth()
  const [balances, setBalances] = useState<MyBalances>({ global: 0, events: [] })
  const [loadingBalances, setLoadingBalances] = useState(true)
  const [amount, setAmount] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!user) {
      setLoadingBalances(false)
      return
    }
    let active = true
    getMyBalances(user.id)
      .then((b) => {
        if (active) setBalances(b)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingBalances(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const eventBalance = eventBalanceFor(balances, candidate.eventId, candidate.category)
  const available = eventBalance + balances.global
  const eventBalanceLabel = candidate.category === 'tim' ? 'Suara Tim Terbaik' : 'Suara Peserta Terbaik'

  function clamp(next: number) {
    if (Number.isNaN(next)) return 1
    return Math.max(1, Math.min(next, Math.max(available, 1)))
  }

  async function onSubmit() {
    if (amount < 1) return
    if (amount > available) {
      setError('Saldo suara tidak cukup.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await castVote(candidate.id, amount)
      setSuccess(true)
      onVoted?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim suara')
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
          <X size={18} />
        </button>

        {success ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto text-green-500" size={48} />
            <h3 className="mt-3 text-xl font-extrabold text-primary-900">Vote berhasil!</h3>
            <p className="mt-1 text-sm text-slate-600">
              {amount} suara dikirim untuk <span className="font-semibold text-primary-800">{candidate.name}</span>.
            </p>
            <button onClick={onClose} className="btn-primary mt-6 w-full">Selesai</button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 border-b border-primary-100 pb-4">
              <img src={candidate.image} alt={candidate.name} className="h-16 w-16 rounded-2xl object-cover" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold uppercase tracking-wide text-magenta-600">{candidate.team || 'Kandidat'}</p>
                <h3 className="truncate text-lg font-extrabold text-primary-900">{candidate.name}</h3>
                <p className="text-xs text-slate-500">{candidate.votes.toLocaleString('id-ID')} suara saat ini</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-primary-50 px-3 py-2">
                <p className="text-xs text-slate-500">{eventBalanceLabel}</p>
                <p className="text-lg font-extrabold text-primary-800">{loadingBalances ? '…' : eventBalance}</p>
              </div>
              <div className="rounded-xl bg-primary-50 px-3 py-2">
                <p className="text-xs text-slate-500">Kuota Global</p>
                <p className="text-lg font-extrabold text-primary-800">{loadingBalances ? '…' : balances.global}</p>
              </div>
            </div>

            {available === 0 ? (
              <div className="mt-4 rounded-2xl bg-orange-50 p-4 text-center text-sm text-orange-700">
                <p className="font-semibold">Kamu belum punya suara untuk event ini.</p>
                <p className="mt-1">Beli tiket event (1 hari = 1 suara) atau paket kuota.</p>
                <Link to="/event" className="btn-primary mt-3 w-full text-sm"><Ticket size={16} /> Beli Tiket</Link>
              </div>
            ) : (
              <>
                <p className="mt-4 text-sm font-semibold text-primary-900">Jumlah suara</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={() => setAmount((a) => clamp(a - 1))} className="grid h-10 w-10 place-items-center rounded-xl border border-primary-100 text-primary-700 hover:bg-primary-50">
                    <Minus size={16} />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={available}
                    value={amount}
                    onChange={(e) => setAmount(clamp(Number(e.target.value)))}
                    className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-2.5 text-center text-lg font-bold outline-none focus:border-primary-400"
                  />
                  <button type="button" onClick={() => setAmount((a) => clamp(a + 1))} className="grid h-10 w-10 place-items-center rounded-xl border border-primary-100 text-primary-700 hover:bg-primary-50">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="mt-2 flex gap-2">
                  {[1, 5, 10].map((n) => (
                    <button key={n} type="button" onClick={() => setAmount(clamp(n))} className="rounded-full border border-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50">
                      {n}
                    </button>
                  ))}
                  <button type="button" onClick={() => setAmount(Math.max(available, 1))} className="rounded-full border border-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50">
                    Max ({available})
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-500">Total tersedia: {available} suara. Saldo event dipakai lebih dulu, lalu kuota global.</p>

                {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

                <button onClick={onSubmit} disabled={submitting} className="btn-primary mt-4 w-full disabled:opacity-60">
                  <Vote size={16} /> {submitting ? 'Mengirim...' : `Kirim ${amount} Suara`}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
