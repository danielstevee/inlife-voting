import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { useAuth } from '../../context/AuthContext'

export default function RegisterPage() {
  const { signUp, configured } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'penonton' | 'peserta'>('penonton')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signUp({ email, password, fullName, role })
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell title="Daftar Akun" desc="Pilih peran: Penonton (bisa vote) atau Peserta (kandidat lomba).">
      {!configured && (
        <div className="mx-auto mb-4 max-w-md rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
          Supabase belum dikonfigurasi. Isi <code>.env</code> agar pendaftaran aktif.
        </div>
      )}

      {success ? (
        <div className="mx-auto max-w-md rounded-3xl border border-primary-100 bg-white p-8 text-center shadow-card">
          <h3 className="text-xl font-bold text-primary-900">Pendaftaran berhasil</h3>
          <p className="mt-2 text-sm text-slate-600">Cek email kamu untuk verifikasi (jika diaktifkan), lalu masuk.</p>
          <Link to="/login" className="btn-primary mt-6 w-full">Ke Halaman Masuk</Link>
        </div>
      ) : (
        <form className="mx-auto max-w-md space-y-4 rounded-3xl border border-primary-100 bg-white p-8 shadow-card" onSubmit={onSubmit}>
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
      )}
    </PageShell>
  )
}
