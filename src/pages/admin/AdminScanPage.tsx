import {
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  RefreshCw,
  ScanLine,
  Search,
  XCircle,
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { checkInTicket, getRecentCheckIns } from '../../lib/api/tickets'
import type { CheckInHistoryItem, CheckInResult } from '../../lib/api/tickets'
import { formatDateTime } from '../../lib/format'

const SCANNER_ELEMENT_ID = 'ticket-scanner'

export default function AdminScanPage() {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const busyRef = useRef(false)
  const lastRef = useRef<{ code: string; at: number }>({ code: '', at: 0 })

  const [scanning, setScanning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)

  const [manual, setManual] = useState('')
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<CheckInResult | null>(null)
  const [resultError, setResultError] = useState<string | null>(null)

  const [history, setHistory] = useState<CheckInHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)

  const loadHistory = useCallback(async () => {
    try {
      const rows = await getRecentCheckIns()
      setHistory(rows)
      setHistoryError(null)
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : 'Gagal memuat riwayat check-in')
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const handleCheckIn = useCallback(
    async (raw: string) => {
      const code = raw.trim()
      if (!code) return
      if (busyRef.current) return
      const now = Date.now()
      if (lastRef.current.code === code && now - lastRef.current.at < 2500) return

      busyRef.current = true
      lastRef.current = { code, at: now }
      setChecking(true)
      setResultError(null)
      setResult(null)
      try {
        const res = await checkInTicket(code)
        setResult(res)
        void loadHistory()
      } catch (err) {
        setResultError(err instanceof Error ? err.message : 'Gagal check-in tiket')
      } finally {
        busyRef.current = false
        setChecking(false)
      }
    },
    [loadHistory],
  )

  async function startScanner() {
    if (scanning || starting) return
    setScanError(null)
    setStarting(true)
    try {
      const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          void handleCheckIn(decodedText)
        },
        () => {},
      )
      setScanning(true)
    } catch (err) {
      scannerRef.current = null
      setScanError(
        err instanceof Error && err.message
          ? `Kamera tidak dapat digunakan: ${err.message}`
          : 'Kamera tidak dapat digunakan. Pastikan izin kamera aktif dan situs dibuka lewat HTTPS/localhost.',
      )
    } finally {
      setStarting(false)
    }
  }

  async function stopScanner() {
    const scanner = scannerRef.current
    scannerRef.current = null
    if (scanner) {
      try {
        await scanner.stop()
      } catch {
        // abaikan bila scanner belum berjalan
      }
      try {
        scanner.clear()
      } catch {
        // abaikan
      }
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current
      scannerRef.current = null
      if (scanner) {
        scanner.stop().catch(() => {})
      }
    }
  }, [])

  function onSubmitManual(e: FormEvent) {
    e.preventDefault()
    if (!manual.trim()) return
    void handleCheckIn(manual)
    setManual('')
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-primary-900">Scan Tiket</h1>
        <p className="mt-1 text-sm text-slate-500">Pindai QR e-tiket pengunjung untuk mencatat kehadiran di hari H.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-900">
              <ScanLine size={18} className="text-orange-500" /> Pemindai QR
            </h2>
            {scanning ? (
              <button
                type="button"
                onClick={() => void stopScanner()}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <CameraOff size={14} /> Hentikan Kamera
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startScanner()}
                disabled={starting}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-800 disabled:opacity-60"
              >
                {starting ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />} Mulai Kamera
              </button>
            )}
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-dashed border-primary-200 bg-primary-50/60">
            <div id={SCANNER_ELEMENT_ID} className="mx-auto w-full max-w-sm" />
            {!scanning && (
              <p className="px-4 pb-4 text-center text-xs text-slate-500">
                Arahkan kamera ke QR e-tiket pengunjung. Kamera memerlukan HTTPS atau localhost.
              </p>
            )}
          </div>

          {scanError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{scanError}</p>}

          <form onSubmit={onSubmitManual} className="mt-4">
            <label className="mb-1 block text-sm font-semibold text-primary-900">Atau masukkan kode tiket manual</label>
            <div className="flex gap-2">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="TKT-XXXXXXXX"
                className="min-w-0 flex-1 rounded-xl border border-primary-200 bg-white px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-primary-500"
              />
              <button
                type="submit"
                disabled={checking || !manual.trim()}
                className="btn-primary shrink-0 text-sm disabled:opacity-60"
              >
                {checking ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Check-in
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-primary-900">Hasil Pemeriksaan</h2>

          {checking && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-primary-50 p-4 text-sm text-primary-800">
              <Loader2 size={18} className="animate-spin" />
              Memeriksa tiket...
            </div>
          )}

          {!checking && !result && !resultError && (
            <p className="mt-4 rounded-2xl border border-dashed border-primary-200 bg-primary-50/40 px-4 py-10 text-center text-sm text-slate-500">
              Pindai QR atau masukkan kode tiket untuk memeriksa keabsahan tiket.
            </p>
          )}

          {!checking && resultError && (
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
              <XCircle size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Check-in gagal</p>
                <p className="text-sm">{resultError}</p>
              </div>
            </div>
          )}

          {!checking && result && (
            <div className={`mt-4 rounded-2xl p-4 ${result.already ? 'bg-orange-50 text-orange-800' : 'bg-green-50 text-green-800'}`}>
              <div className="flex items-start gap-3">
                {result.already ? <Clock size={22} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={22} className="mt-0.5 shrink-0" />}
                <div className="min-w-0">
                  <p className="font-bold">{result.already ? 'Tiket sudah pernah check-in' : 'Check-in berhasil'}</p>
                  <p className="text-sm">
                    {result.already
                      ? 'Kode ini sudah dipakai sebelumnya. Jangan izinkan masuk kembali.'
                      : 'Tiket valid. Pengunjung boleh masuk.'}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 rounded-xl bg-white/70 p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Nama</dt>
                  <dd className="text-right font-semibold text-primary-900">{result.buyer_name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="text-right break-all font-semibold text-primary-900">{result.buyer_email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Event</dt>
                  <dd className="text-right font-semibold text-primary-900">{result.event_title}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Hari</dt>
                  <dd className="text-right font-semibold text-primary-900">
                    {result.day_label}
                    {result.day_date ? ` · ${result.day_date}` : ''}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Kode tiket</dt>
                  <dd className="text-right font-mono text-xs font-bold text-primary-900">{result.ticket_code}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Waktu check-in</dt>
                  <dd className="text-right font-semibold text-primary-900">{formatDateTime(result.checked_in_at)}</dd>
                </div>
              </dl>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-primary-100 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary-100 pb-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-900">
            <History size={18} className="text-orange-500" /> Check-in Terakhir
          </h2>
          <button
            type="button"
            onClick={() => {
              setHistoryLoading(true)
              void loadHistory()
            }}
            disabled={historyLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 px-3.5 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-50 disabled:opacity-60"
          >
            <RefreshCw size={13} className={historyLoading ? 'animate-spin' : ''} /> Muat Ulang
          </button>
        </div>

        {historyError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{historyError}</p>}

        {historyLoading ? (
          <div className="mt-3 h-32 animate-pulse rounded-2xl bg-primary-50" />
        ) : history.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-primary-200 bg-primary-50/40 px-4 py-8 text-center text-sm text-slate-500">
            Belum ada tiket yang check-in.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Pengguna</th>
                  <th className="px-4 py-3 font-semibold">Event & Hari</th>
                  <th className="px-4 py-3 font-semibold">Kode Tiket</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, index) => (
                  <tr key={`${item.ticket_code}-${index}`} className="border-b border-primary-50 last:border-0">
                    <td className="px-4 py-3 text-slate-500">{formatDateTime(item.checked_in_at)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-primary-900">{item.buyer_name}</p>
                      <p className="text-xs text-slate-500">{item.buyer_email}</p>
                    </td>
                    <td className="px-4 py-3 text-primary-900">
                      {item.event_title}
                      <span className="block text-xs text-slate-500">
                        {item.day_label}
                        {item.day_date ? ` · ${item.day_date}` : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.ticket_code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
