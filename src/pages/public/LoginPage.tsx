import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'
import { resendConfirmation } from '../../lib/api/auth'

export default function LoginPage() {
  const { signIn, configured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const navState = location.state as { from?: { pathname?: string }; intent?: string } | null
  const redirectTo = navState?.from?.pathname ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [needsConfirm, setNeedsConfirm] = useState(false)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setNeedsConfirm(false)
    setSubmitting(true)
    try {
      await signIn(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk'
      setError(msg)
      setNeedsConfirm(/email not confirmed/i.test(msg))
    } finally {
      setSubmitting(false)
    }
  }

  async function onResend() {
    setError(null)
    setInfo(null)
    setResending(true)
    try {
      await resendConfirmation(email)
      setInfo('Email verifikasi sudah dikirim ulang. Cek inbox/spam lalu login lagi.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim ulang email')
    } finally {
      setResending(false)
    }
  }

  return (
    <PageShell title="Masuk" desc="Masuk untuk melihat saldo suara, membeli tiket, dan melakukan voting.">
      {!configured && (
        <div className="mx-auto mb-4 max-w-md rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
          Supabase belum dikonfigurasi. Isi <code>.env</code> agar login aktif.
        </div>
      )}
      <form className="mx-auto max-w-md space-y-4 rounded-3xl border border-primary-100 bg-white p-8 shadow-card" onSubmit={onSubmit}>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {needsConfirm && (
          <div className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700">
            <p>Email kamu belum diverifikasi.</p>
            <button type="button" onClick={onResend} disabled={resending} className="mt-1 font-semibold underline disabled:opacity-60">
              {resending ? 'Mengirim...' : 'Kirim ulang email verifikasi'}
            </button>
          </div>
        )}
        {info && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{info}</p>}
        <button className="btn-primary w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
        <p className="text-center text-sm text-slate-500">Belum punya akun? <Link to="/register" state={{ intent: navState?.intent, from: navState?.from }} className="font-semibold text-primary-700">Daftar</Link></p>
      </form>
    </PageShell>
  )
}
