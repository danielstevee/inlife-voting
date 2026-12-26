import { supabase } from '../supabase'

export type OrderStatus = 'pending' | 'paid' | 'rejected'
export type PaymentMethod = 'tunai' | 'qris'

export type OrderDayTicket = {
  event_day_id: string
  ticket_code: string | null
  day_label: string | null
  day_date: string | null
  checked_in_at: string | null
}

export type OrderRow = {
  id: string
  user_id?: string
  kind: 'ticket' | 'quota'
  event_id: string | null
  event_day_ids: string[]
  days: OrderDayTicket[]
  quota_product_id: string | null
  quota_product_name?: string | null
  quantity: number
  total_price: number
  status: OrderStatus
  payment_method: PaymentMethod | null
  proof_url: string | null
  paid_at: string | null
  reject_reason?: string | null
  reviewed_at?: string | null
  created_at: string
  events: { title: string } | { title: string }[] | null
  profiles?: { full_name: string; email: string } | { full_name: string; email: string }[] | null
}

type RawOrderDay = {
  event_day_id: string
  ticket_code?: string | null
  checked_in_at?: string | null
  event_days?: { label: string; date: string } | { label: string; date: string }[] | null
}

type RawOrder = {
  id: string
  user_id: string
  kind: 'ticket' | 'quota'
  event_id: string | null
  quota_product_id: string | null
  quantity: number
  total_price: number
  status: OrderStatus
  payment_method: PaymentMethod | null
  proof_url: string | null
  paid_at: string | null
  reject_reason: string | null
  reviewed_at: string | null
  created_at: string
  events: { title: string } | { title: string }[] | null
  quota_products?: { name: string } | { name: string }[] | null
  profiles?: { full_name: string; email: string } | { full_name: string; email: string }[] | null
  order_days?: RawOrderDay[] | null
}

function mapOrder(row: RawOrder): OrderRow {
  const productRel = row.quota_products
  const productName = Array.isArray(productRel) ? productRel[0]?.name : productRel?.name
  const dayRows = row.order_days ?? []
  return {
    id: row.id,
    user_id: row.user_id,
    kind: row.kind,
    event_id: row.event_id,
    event_day_ids: dayRows.map((d) => d.event_day_id),
    days: dayRows.map((d) => {
      const rel = d.event_days
      const info = Array.isArray(rel) ? rel[0] : rel
      return {
        event_day_id: d.event_day_id,
        ticket_code: d.ticket_code ?? null,
        day_label: info?.label ?? null,
        day_date: info?.date ?? null,
        checked_in_at: d.checked_in_at ?? null,
      }
    }),
    quota_product_id: row.quota_product_id,
    quota_product_name: productName ?? null,
    quantity: row.quantity,
    total_price: row.total_price,
    status: row.status,
    payment_method: row.payment_method,
    proof_url: row.proof_url,
    paid_at: row.paid_at,
    reject_reason: row.reject_reason,
    reviewed_at: row.reviewed_at,
    created_at: row.created_at,
    events: row.events ?? null,
    profiles: row.profiles ?? null,
  }
}

const ORDER_SELECT = '*, events(title), quota_products(name), order_days(event_day_id, ticket_code, checked_in_at, event_days(label, date))'
const ADMIN_ORDER_SELECT = '*, events(title), quota_products(name), profiles!orders_user_id_fkey(full_name, email), order_days(event_day_id, ticket_code, checked_in_at, event_days(label, date))'

export async function createTicketOrder(eventId: string, dayIds: string[]): Promise<string> {
  const { data, error } = await supabase.rpc('create_ticket_order', {
    p_event_id: eventId,
    p_day_ids: dayIds,
  })
  if (error) throw new Error(error.message)
  return data as string
}

export async function createQuotaOrder(productId: string, quantity: number): Promise<string> {
  const { data, error } = await supabase.rpc('create_quota_order', {
    p_product_id: productId,
    p_quantity: quantity,
  })
  if (error) throw new Error(error.message)
  return data as string
}

export async function uploadPaymentProof(orderId: string, file: File): Promise<string> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw new Error(userError.message)
  const userId = userData.user?.id
  if (!userId) throw new Error('Silakan masuk terlebih dahulu.')

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${userId}/${orderId}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('payment-proofs').upload(path, file, { upsert: true })
  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('payment-proofs').getPublicUrl(path)
  return data.publicUrl
}

export async function submitPayment(
  orderId: string,
  method: PaymentMethod,
  proofUrl?: string | null,
): Promise<void> {
  const { error } = await supabase.rpc('submit_payment', {
    p_order_id: orderId,
    p_method: method,
    p_proof_url: proofUrl ?? null,
  })
  if (error) throw new Error(error.message)
}

export async function getMyOrders(): Promise<OrderRow[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw new Error(userError.message)
  const userId = userData.user?.id
  if (!userId) return []

  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as unknown as RawOrder[]).map(mapOrder)
}

export async function getOrderById(id: string): Promise<OrderRow | null> {
  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapOrder(data as unknown as RawOrder) : null
}

export async function getAdminOrders(): Promise<OrderRow[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(ADMIN_ORDER_SELECT)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as unknown as RawOrder[]).map(mapOrder)
}

export async function approveOrder(orderId: string): Promise<void> {
  const { error } = await supabase.rpc('approve_order', { p_order_id: orderId })
  if (error) throw new Error(error.message)
}

export async function rejectOrder(orderId: string, reason: string): Promise<void> {
  const { error } = await supabase.rpc('reject_order', {
    p_order_id: orderId,
    p_reason: reason,
  })
  if (error) throw new Error(error.message)
}

export async function cancelOrder(orderId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_order', { p_order_id: orderId })
  if (error) throw new Error(error.message)
}

export function orderEventTitle(order: OrderRow): string {
  const rel = order.events
  const title = Array.isArray(rel) ? rel[0]?.title : rel?.title
  return title ?? 'Event'
}

export function orderCustomer(order: OrderRow): { full_name: string; email: string } {
  const rel = order.profiles
  const profile = Array.isArray(rel) ? rel[0] : rel
  return { full_name: profile?.full_name ?? '-', email: profile?.email ?? '-' }
}
