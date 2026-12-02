import { isSupabaseConfigured, supabase } from '../supabase'

export type OrderStatus = 'pending' | 'paid' | 'rejected'

export type OrderRow = {
  id: string
  kind: 'ticket' | 'quota'
  event_id: string | null
  event_day_ids: string[]
  quota_product_id: string | null
  quantity: number
  total_price: number
  status: OrderStatus
  payment_method: 'tunai' | 'qris' | null
  proof_url: string | null
  paid_at: string | null
  created_at: string
  events: { title: string } | { title: string }[] | null
}

export type PaymentMethod = 'tunai' | 'qris'

export async function createTicketOrder(eventId: string, dayIds: string[]): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi')
  const { data, error } = await supabase.rpc('create_ticket_order', {
    p_event_id: eventId,
    p_day_ids: dayIds,
  })
  if (error) throw new Error(error.message)
  return data as string
}

export async function createQuotaOrder(productId: string, quantity: number): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi')
  const { data, error } = await supabase.rpc('create_quota_order', {
    p_product_id: productId,
    p_quantity: quantity,
  })
  if (error) throw new Error(error.message)
  return data as string
}

export async function payOrderSimulated(orderId: string, method: PaymentMethod): Promise<void> {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi')
  const { error } = await supabase.rpc('pay_order_simulated', {
    p_order_id: orderId,
    p_method: method,
  })
  if (error) throw new Error(error.message)
}

export async function getMyOrders(): Promise<OrderRow[]> {
  if (!isSupabaseConfigured) return []
  const { data, error } = await supabase
    .from('orders')
    .select('*, events(title)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as OrderRow[]) ?? []
}

export async function getOrderById(id: string): Promise<OrderRow | null> {
  if (!isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('orders')
    .select('*, events(title)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as OrderRow | null) ?? null
}

export function orderEventTitle(order: OrderRow): string {
  const rel = order.events
  const title = Array.isArray(rel) ? rel[0]?.title : rel?.title
  return title ?? 'Event'
}
