import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'

type Status = 'checking' | 'success' | 'error'

export default function AuthCallbackPage() {
  const [status, setStatus] = useState<Status>('checking')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function run() {
      if (!isSupabaseConfigured) {
        setStatus('error')
        setMessage('Supabase belum dikonfigurasi.')
        return
      }

      const params = new URLSearchParams(window.location.search)
      const errorDescription = params.get('error_description')
      if (errorDescription) {
        setStatus('error')
        setMessage(errorDescription)
        return
      }

      try {
        const tokenHash = params.get('token_hash')
        const type = params.get('type')
        if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as 'signup' })
          if (error) throw error
        }

        let hasSession = false
        for (let i = 0; i < 6; i += 1) {
          const { data } = await supabase.auth.getSession()
          if (data.session) {
            hasSession = true
            break
          }
          await new Promise((resolve) => setTimeout(resolve, 300))
        }

        if (hasSession) {
          await supabase.auth.signOut()
        }

        if (active) setStatus('success')
      } catch (err) {
        if (active) {
          setStatus('error')
          setMessage(err instanceof Error ? err.message : 'Verifikasi email gagal.')
        }
      }
    }

    run()
    return () => {
      active = false
    }
  }, [])

  return (
    <PageShell title="Verifikasi Email" desc="Menyelesaikan verifikasi akunmu.">
      <div className="mx-auto max-w-md rounded-3xl border border-primary-100 bg-white p-8 text-center shadow-card">
        {status === 'checking' && (
          <>
            <Loader2 className="mx-auto animate-spin text-primary-600" size={40} />
            <h3 className="mt-4 text-xl font-bold text-primary-900">Memverifikasi email...</h3>
            <p className="mt-2 text-sm text-slate-500">Mohon tunggu sebentar.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto text-green-500" size={44} />
            <h3 className="mt-4 text-xl font-bold text-primary-900">Email berhasil diverifikasi</h3>
            <p className="mt-2 text-sm text-slate-600">Akunmu sudah aktif. Silakan masuk dengan email dan password kamu.</p>
            <Link to="/login" className="btn-primary mt-6 w-full">Masuk</Link>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="mx-auto text-red-500" size={44} />
            <h3 className="mt-4 text-xl font-bold text-primary-900">Verifikasi gagal</h3>
            <p className="mt-2 text-sm text-slate-600">{message || 'Link verifikasi tidak valid atau sudah kedaluwarsa.'}</p>
            <Link to="/login" className="btn-primary mt-6 w-full">Kembali ke Masuk</Link>
          </>
        )}
      </div>
    </PageShell>
  )
}
