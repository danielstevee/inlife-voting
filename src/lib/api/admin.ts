import { supabase } from '../supabase'
import type { EventCategory, EventDay, Role } from '../../types'

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

export type AdminEvent = {
  id: string
  slug: string
  title: string
  location: string
  image: string
  description: string
  is_active: boolean
  days: EventDay[]
}

type AdminEventRow = Omit<AdminEvent, 'days'> & { event_days: EventDay[] | null }

export async function listAdminEvents(): Promise<AdminEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*, event_days(*)')
    .order('created_at', { ascending: true })
  check(error)
  return ((data ?? []) as unknown as AdminEventRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    image: row.image,
    description: row.description,
    is_active: row.is_active,
    days: [...(row.event_days ?? [])].sort((a, b) => a.id.localeCompare(b.id)),
  }))
}

export type AdminStats = {
  users: number
  events: number
  candidates: number
  pendingOrders: number
  paidOrders: number
  paidRevenue: number
  totalVotes: number
}

export async function getAdminStats(): Promise<AdminStats> {
  const [users, events, candidates, pending, paid, paidRows, voteRows] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('events').select('id', { count: 'exact', head: true }),
    supabase.from('candidates').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'paid'),
    supabase.from('orders').select('total_price').eq('status', 'paid'),
    supabase.from('candidates').select('votes'),
  ])

  for (const res of [users, events, candidates, pending, paid, paidRows, voteRows]) {
    check(res.error)
  }

  return {
    users: users.count ?? 0,
    events: events.count ?? 0,
    candidates: candidates.count ?? 0,
    pendingOrders: pending.count ?? 0,
    paidOrders: paid.count ?? 0,
    paidRevenue: ((paidRows.data ?? []) as { total_price: number }[]).reduce((sum, row) => sum + row.total_price, 0),
    totalVotes: ((voteRows.data ?? []) as { votes: number }[]).reduce((sum, row) => sum + row.votes, 0),
  }
}

export type AdminProfile = {
  id: string
  email: string
  full_name: string
  role: Role
  created_at: string
}

export async function listProfiles(): Promise<AdminProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, created_at')
    .order('created_at', { ascending: false })
  check(error)
  return (data ?? []) as AdminProfile[]
}

export async function setUserRole(userId: string, role: Role): Promise<void> {
  const { error } = await supabase.rpc('admin_set_role', { p_user_id: userId, p_role: role })
  check(error)
}

export type EventInput = {
  id: string
  slug: string
  title: string
  location: string
  image: string
  description: string
  is_active: boolean
}

export async function createEvent(input: EventInput): Promise<void> {
  const { error } = await supabase.from('events').insert(input)
  check(error)
}

export async function updateEvent(id: string, input: Omit<EventInput, 'id'>): Promise<void> {
  const { error } = await supabase.from('events').update(input).eq('id', id)
  check(error)
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await supabase.from('events').delete().eq('id', id)
  check(error)
}

export type EventDayInput = {
  id: string
  event_id: string
  label: string
  date: string
  price: number
  stock: number | null
}

export async function createEventDay(input: EventDayInput): Promise<void> {
  const { error } = await supabase.from('event_days').insert(input)
  check(error)
}

export async function updateEventDay(
  id: string,
  input: Omit<EventDayInput, 'id' | 'event_id'>,
): Promise<void> {
  const { error } = await supabase.from('event_days').update(input).eq('id', id)
  check(error)
}

export async function deleteEventDay(id: string): Promise<void> {
  const { error } = await supabase.from('event_days').delete().eq('id', id)
  check(error)
}

export type CandidateInput = {
  id: string
  event_id: string
  category: EventCategory
  name: string
  team: string
  image: string
  bio: string
  votes: number
}

export async function createCandidate(input: CandidateInput): Promise<void> {
  const { error } = await supabase.from('candidates').insert({
    ...input,
    team: input.team || null,
    bio: input.bio || null,
  })
  check(error)
}

export async function updateCandidate(id: string, input: Omit<CandidateInput, 'id' | 'votes'>): Promise<void> {
  const { error } = await supabase
    .from('candidates')
    .update({
      ...input,
      team: input.team || null,
      bio: input.bio || null,
    })
    .eq('id', id)
  check(error)
}

export async function deleteCandidate(id: string): Promise<void> {
  const { error } = await supabase.from('candidates').delete().eq('id', id)
  check(error)
}

export type QuotaProductInput = {
  id: string
  name: string
  price: number
  quota_amount: number
  stock: number | null
  is_active: boolean
}

export async function createQuotaProduct(input: QuotaProductInput): Promise<void> {
  const { error } = await supabase.from('quota_products').insert(input)
  check(error)
}

export async function updateQuotaProduct(
  id: string,
  input: Omit<QuotaProductInput, 'id'>,
): Promise<void> {
  const { error } = await supabase.from('quota_products').update(input).eq('id', id)
  check(error)
}

export async function deleteQuotaProduct(id: string): Promise<void> {
  const { error } = await supabase.from('quota_products').delete().eq('id', id)
  check(error)
}
