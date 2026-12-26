import { CheckCircle2, EyeOff, MessageCircle, Minus, Plus, Ticket, Vote, X } from 'lucide-react'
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
  const { user, profile } = useAuth()
  const [balances, setBalances] = useState<MyBalances>({ global: 0, events: [] })
  const [loadingBalances, setLoadingBalances] = useState(true)
  const [amount, setAmount] = useState(1)
  const [withMessage, setWithMessage] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (profile?.full_name) {
      setDisplayName((prev) => prev || profile.full_name)
    }
  }, [profile])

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

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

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
    if (withMessage) {
      const trimmed = message.trim()
      if (trimmed.length < 3) {
        setError('Pesan dukungan minimal 3 karakter.')
        return
      }
      if (!isAnonymous && !displayName.trim()) {
        setError('Nama wajib diisi, atau centang sembunyikan nama.')
        return
      }
    }
    setSubmitting(true)
    setError(null)
    try {
      await castVote(
        candidate.id,
        amount,
        withMessage
          ? { displayName, message, isAnonymous }
          : undefined,
      )
      setSuccess(true)
      onVoted?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim suara')
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-white sm:flex sm:items-center sm:justify-center sm:bg-primary-950/60 sm:p-4 sm:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mx-auto flex min-h-full w-full max-w-lg flex-col bg-white sm:min-h-0 sm:max-h-[92vh] sm:max-w-lg sm:overflow-hidden sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-primary-100 bg-white/95 px-4 py-4 backdrop-blur sm:px-6">
          <img src={candidate.image} alt={candidate.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-magenta-600">{candidate.team || 'Kandidat'}</p>
            <h3 className="truncate text-base font-extrabold text-primary-900 sm:text-lg">{candidate.name}</h3>
            <p className="text-xs text-slate-500">{candidate.votes.toLocaleString('id-ID')} suara saat ini</p>
          </div>
          <button onClick={onClose} className="shrink-0 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="tutup">
            <X size={20} />
          </button>
        </header>

        {success ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
            <CheckCircle2 className="text-green-500" size={56} />
            <h3 className="mt-4 text-2xl font-extrabold text-primary-900">Vote berhasil!</h3>
            <p className="mt-2 text-sm text-slate-600">
              {amount} suara dikirim untuk <span className="font-semibold text-primary-800">{candidate.name}</span>.
            </p>
            {withMessage && (
              <p className="mt-2 text-xs text-slate-500">Pesan dukunganmu sudah tampil di halaman kandidat.</p>
            )}
            <button onClick={onClose} className="btn-primary mt-8 w-full max-w-xs">Selesai</button>
          </div>
        ) : (
          <>
            <div className="flex-1 px-4 py-5 sm:overflow-y-auto sm:px-6">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-primary-50 px-3 py-2.5">
                  <p className="text-xs text-slate-500">{eventBalanceLabel}</p>
                  <p className="text-lg font-extrabold text-primary-800">{loadingBalances ? '…' : eventBalance}</p>
                </div>
                <div className="rounded-xl bg-primary-50 px-3 py-2.5">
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
                  <p className="mt-5 text-sm font-semibold text-primary-900">Jumlah suara</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" onClick={() => setAmount((a) => clamp(a - 1))} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-primary-100 text-primary-700 hover:bg-primary-50">
                      <Minus size={16} />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={available}
                      value={amount}
                      onChange={(e) => setAmount(clamp(Number(e.target.value)))}
                      className="w-full min-w-0 rounded-xl border border-primary-100 bg-slate-50 px-4 py-2.5 text-center text-lg font-bold outline-none focus:border-primary-400"
                    />
                    <button type="button" onClick={() => setAmount((a) => clamp(a + 1))} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-primary-100 text-primary-700 hover:bg-primary-50">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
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

                  <div className="mt-4 rounded-2xl border border-primary-100 bg-primary-50/50 p-3 sm:p-4">
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary-900">
                      <input
                        type="checkbox"
                        checked={withMessage}
                        onChange={(e) => setWithMessage(e.target.checked)}
                        className="h-4 w-4 accent-primary-700"
                      />
                      <MessageCircle size={15} className="text-orange-500" /> Sertakan pesan dukungan
                    </label>
                    <p className="mt-1 pl-6 text-xs text-slate-500">Pesan dan namamu akan tampil di halaman kandidat.</p>

                    {withMessage && (
                      <div className="mt-3 space-y-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-600">Nama yang ditampilkan</label>
                          <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            maxLength={60}
                            disabled={isAnonymous}
                            placeholder={isAnonymous ? 'Anonim' : 'Contoh: Daniel'}
                            className="w-full rounded-xl border border-primary-100 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-600">Pesan</label>
                          <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={3}
                            maxLength={280}
                            placeholder="Tulis semangat atau dukunganmu..."
                            className="w-full resize-none rounded-xl border border-primary-100 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-400"
                          />
                          <p className="mt-1 text-right text-[11px] text-slate-400">{message.length}/280</p>
                        </div>
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={isAnonymous}
                            onChange={(e) => setIsAnonymous(e.target.checked)}
                            className="h-4 w-4 accent-primary-700"
                          />
                          <EyeOff size={14} className="text-slate-500" /> Sembunyikan nama (tampil sebagai Anonim)
                        </label>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {available > 0 && (
              <footer className="sticky bottom-0 border-t border-primary-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
                {error && <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
                <button onClick={onSubmit} disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                  <Vote size={16} /> {submitting ? 'Mengirim...' : `Kirim ${amount} Suara`}
                </button>
              </footer>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
