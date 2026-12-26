import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as { intent?: string; from?: { pathname?: string } } | null
  const isEventFlow = state?.intent === 'event'
  const fromPath = state?.from?.pathname

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'penonton' | 'peserta'>('penonton')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signUp({ email, password, fullName, role })
      navigate(fromPath ?? '/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell
      title="Daftar Akun"
      desc={isEventFlow ? 'Daftar untuk event: pilih sebagai penonton (bisa vote) atau peserta lomba.' : 'Buat akun untuk mulai mengumpulkan suara dan voting kandidat favoritmu.'}
    >
      <form className="mx-auto max-w-md space-y-4 rounded-3xl border border-primary-100 bg-white p-8" onSubmit={onSubmit}>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Nama Lengkap</label>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama kamu" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Password</label>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-primary-900">Daftar sebagai</label>
          <select value={role} onChange={(e) => setRole(e.target.value as 'penonton' | 'peserta')} className="w-full rounded-xl border border-primary-100 bg-slate-50 px-4 py-3 outline-none focus:border-primary-400">
            <option value="penonton">Penonton (bisa voting)</option>
            <option value="peserta">Peserta Lomba (kandidat)</option>
          </select>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? 'Memproses...' : 'Buat Akun'}
        </button>
        <p className="text-center text-sm text-slate-500">Sudah punya akun? <Link to="/login" className="font-semibold text-primary-700">Masuk</Link></p>
      </form>
    </PageShell>
  )
}
