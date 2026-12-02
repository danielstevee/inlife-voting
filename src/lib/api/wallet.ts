import { isSupabaseConfigured, supabase } from '../supabase'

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

export async function getMyBalances(userId: string): Promise<MyBalances> {
  if (!isSupabaseConfigured) return { global: 0, events: [] }

  const [{ data: wallet }, { data: eventWallets }] = await Promise.all([
    supabase.from('wallets').select('balance').eq('user_id', userId).maybeSingle(),
    supabase.from('event_wallets').select('event_id, category, balance, events(title)').eq('user_id', userId),
  ])

  const events: EventBalance[] = (eventWallets ?? [])
    .filter((row) => row.balance > 0)
    .map((row) => {
      const rel = row.events as { title?: string } | { title?: string }[] | null
      const title = Array.isArray(rel) ? rel[0]?.title : rel?.title
      return {
        event_id: row.event_id as string,
        event_title: title ?? 'Event',
        category: (row.category as EventCategory) ?? 'tim',
        balance: row.balance as number,
      }
    })

  return { global: (wallet?.balance as number | undefined) ?? 0, events }
}

export function eventBalanceFor(balances: MyBalances, eventId: string, category: EventCategory): number {
  return balances.events.find((e) => e.event_id === eventId && e.category === category)?.balance ?? 0
}
