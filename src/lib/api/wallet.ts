import { supabase } from '../supabase'

export type EventCategory = 'tim' | 'peserta'

export type EventBalance = {
  event_id: string
  event_title: string
  category: EventCategory
  balance: number
}

export type MyBalances = {
  global: number
  events: EventBalance[]
}

type BalanceRow = {
  event_id: string
  category: EventCategory
  balance: number
  events: { title: string } | { title: string }[] | null
}

export async function getMyBalances(userId: string): Promise<MyBalances> {
  const [walletRes, balancesRes] = await Promise.all([
    supabase.from('wallets').select('global').eq('user_id', userId).maybeSingle(),
    supabase
      .from('wallet_event_balances')
      .select('event_id, category, balance, events(title)')
      .eq('user_id', userId)
      .gt('balance', 0),
  ])

  if (walletRes.error) throw new Error(walletRes.error.message)
  if (balancesRes.error) throw new Error(balancesRes.error.message)

  const events: EventBalance[] = ((balancesRes.data ?? []) as unknown as BalanceRow[]).map((row) => {
    const rel = row.events
    const title = Array.isArray(rel) ? rel[0]?.title : rel?.title
    return {
      event_id: row.event_id,
      event_title: title ?? 'Event',
      category: row.category,
      balance: row.balance,
    }
  })

  return {
    global: walletRes.data?.global ?? 0,
    events,
  }
}

export function eventBalanceFor(balances: MyBalances, eventId: string, category: EventCategory): number {
  return balances.events.find((item) => item.event_id === eventId && item.category === category)?.balance ?? 0
}
