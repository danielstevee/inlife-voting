import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { signIn, configured } = useAuth()
  const navigate = useNavigate()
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
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk')
    } finally {
      setSubmitting(false)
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
        <button className="btn-primary w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
        <p className="text-center text-sm text-slate-500">Belum punya akun? <Link to="/register" className="font-semibold text-primary-700">Daftar</Link></p>
      </form>
    </PageShell>
  )
}
