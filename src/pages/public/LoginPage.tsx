import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const navState = location.state as { from?: { pathname?: string }; intent?: string } | null
  const redirectTo = navState?.from?.pathname ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell title="Masuk" desc="Masuk untuk melihat saldo suara, membeli tiket, dan melakukan voting.">
      <form className="mx-auto max-w-md space-y-4 rounded-3xl border border-primary-100 bg-white p-8" onSubmit={onSubmit}>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Password</label>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
        <p className="text-center text-sm text-slate-500">Belum punya akun? <Link to="/register" state={{ intent: navState?.intent, from: navState?.from }} className="font-semibold text-primary-700">Daftar</Link></p>
      </form>
    </PageShell>
  )
}
