import { CheckCircle2, Download, Ticket } from 'lucide-react'
import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import type { OrderDayTicket } from '../../lib/api/orders'
import { formatDateTime } from '../../lib/format'

type Props = {
  ticket: OrderDayTicket
  eventTitle: string
  buyerName: string
}

export default function ETicketCard({ ticket, eventTitle, buyerName }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const code = ticket.ticket_code ?? ''
  const checkedIn = !!ticket.checked_in_at

  function onDownload() {
    const canvas = canvasRef.current
    if (!canvas || !code) return
    const link = document.createElement('a')
    link.download = `e-tiket-${code}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="rounded-2xl border border-primary-100 bg-primary-50/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-primary-700">
            <Ticket size={17} />
          </span>
          <div>
            <p className="text-sm font-bold text-primary-900">{eventTitle}</p>
            <p className="text-xs text-slate-500">
              {ticket.day_label ?? 'Hari tiket'}
              {ticket.day_date ? ` · ${ticket.day_date}` : ''}
            </p>
          </div>
        </div>
        {checkedIn && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-bold text-green-700">
            <CheckCircle2 size={12} /> Sudah check-in
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {code ? (
          <div className="shrink-0 rounded-2xl border border-primary-100 bg-white p-3">
            <QRCodeCanvas
              ref={canvasRef}
              value={code}
              size={320}
              marginSize={2}
              level="M"
              style={{ width: 148, height: 148 }}
            />
          </div>
        ) : (
          <div className="grid h-[172px] w-[172px] shrink-0 place-items-center rounded-2xl border border-dashed border-primary-200 bg-white text-center text-xs text-slate-400">
            Kode tiket belum tersedia
          </div>
        )}

        <div className="min-w-0 flex-1 text-sm">
          <p className="text-xs text-slate-500">Nama pembeli</p>
          <p className="font-semibold text-primary-900">{buyerName}</p>

          <p className="mt-2 text-xs text-slate-500">Kode tiket</p>
          <p className="break-all font-mono text-sm font-bold tracking-wide text-primary-900">{code || '-'}</p>

          {checkedIn && (
            <>
              <p className="mt-2 text-xs text-slate-500">Waktu check-in</p>
              <p className="font-semibold text-green-700">{formatDateTime(ticket.checked_in_at)}</p>
            </>
          )}

          <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs text-slate-500">
            Tunjukkan QR ini ke pemantau tiket di lokasi pada hari H.
          </p>

          <button
            type="button"
            onClick={onDownload}
            disabled={!code}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-white px-3.5 py-2 text-xs font-semibold text-primary-700 transition hover:bg-primary-50 disabled:opacity-50"
          >
            <Download size={14} /> Unduh QR (PNG)
          </button>
        </div>
      </div>
    </div>
  )
}
