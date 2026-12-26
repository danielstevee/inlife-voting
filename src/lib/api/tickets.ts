import { supabase } from '../supabase'

export type CheckInResult = {
  ticket_code: string
  order_id: string
  buyer_name: string
  buyer_email: string
  event_title: string
  day_label: string
  day_date: string
  checked_in_at: string
  already: boolean
}

export async function checkInTicket(ticketCode: string): Promise<CheckInResult> {
  const { data, error } = await supabase.rpc('check_in_ticket', { p_ticket_code: ticketCode.trim() })
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as CheckInResult[]
  if (!rows.length) throw new Error('Tiket tidak ditemukan.')
  return rows[0]
}

export type CheckInHistoryItem = {
  ticket_code: string
  checked_in_at: string
  buyer_name: string
  buyer_email: string
  event_title: string
  day_label: string
  day_date: string
}

type SingleOrArray<T> = T | T[] | null | undefined

type RawHistoryRow = {
  ticket_code: string
  checked_in_at: string
  event_days?: SingleOrArray<{ label: string; date: string }>
  orders?:
    | SingleOrArray<{
        events?: SingleOrArray<{ title: string }>
        profiles?: SingleOrArray<{ full_name: string; email: string }>
      }>
}

function one<T>(rel: SingleOrArray<T>): T | null {
  if (!rel) return null
  return Array.isArray(rel) ? rel[0] ?? null : rel
}

export async function getRecentCheckIns(limit = 50): Promise<CheckInHistoryItem[]> {
  const { data, error } = await supabase
    .from('order_days')
    .select('ticket_code, checked_in_at, event_days(label, date), orders(events(title), profiles!orders_user_id_fkey(full_name, email))')
    .not('checked_in_at', 'is', null)
    .order('checked_in_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)

  return ((data ?? []) as unknown as RawHistoryRow[]).map((row) => {
    const day = one(row.event_days)
    const order = one(row.orders)
    const event = one(order?.events)
    const buyer = one(order?.profiles)
    return {
      ticket_code: row.ticket_code,
      checked_in_at: row.checked_in_at,
      buyer_name: buyer?.full_name ?? '-',
      buyer_email: buyer?.email ?? '-',
      event_title: event?.title ?? 'Event',
      day_label: day?.label ?? '-',
      day_date: day?.date ?? '',
    }
  })
}
