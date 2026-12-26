import type { Candidate, EventItem, QuotaProduct } from '../../types'
import { supabase } from '../supabase'

type EventDayRow = {
  id: string
  label: string
  date: string
  price: number
  stock: number | null
}

type EventRow = {
  id: string
  slug: string
  title: string
  location: string
  image: string
  description: string
  event_days: EventDayRow[] | null
}

type CandidateRow = {
  id: string
  event_id: string
  category: 'tim' | 'peserta'
  name: string
  team: string | null
  image: string
  bio: string | null
  votes: number
}

type QuotaProductRow = {
  id: string
  name: string
  price: number
  quota_amount: number
  is_active: boolean
  stock: number | null
}

function isSoldOut(stock: number | null | undefined): boolean {
  return stock != null && stock <= 0
}

function mapEvent(row: EventRow, includeSoldOut: boolean): EventItem | null {
  const allDays = [...(row.event_days ?? [])].sort((a, b) => a.id.localeCompare(b.id))
  const days = allDays
    .filter((d) => includeSoldOut || !isSoldOut(d.stock))
    .map((d) => ({ id: d.id, label: d.label, date: d.date, price: d.price, stock: d.stock }))

  if (!includeSoldOut && allDays.length > 0 && days.length === 0) return null

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    image: row.image,
    description: row.description,
    days,
  }
}

function mapCandidate(row: CandidateRow): Candidate {
  return {
    id: row.id,
    eventId: row.event_id,
    category: row.category,
    name: row.name,
    team: row.team ?? undefined,
    image: row.image,
    bio: row.bio ?? undefined,
    votes: row.votes,
  }
}

export async function fetchEvents(includeInactive = false): Promise<EventItem[]> {
  let query = supabase
    .from('events')
    .select('id, slug, title, location, image, description, event_days(id, label, date, price, stock)')
    .order('created_at', { ascending: true })

  if (!includeInactive) query = query.eq('is_active', true)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return ((data ?? []) as unknown as EventRow[])
    .map((row) => mapEvent(row, includeInactive))
    .filter((event): event is EventItem => event !== null)
}

export async function fetchCandidates(includeInactive = false): Promise<Candidate[]> {
  const columns = includeInactive
    ? 'id, event_id, category, name, team, image, bio, votes'
    : 'id, event_id, category, name, team, image, bio, votes, events!inner(is_active)'

  let query = supabase.from('candidates').select(columns).order('created_at', { ascending: true })
  if (!includeInactive) query = query.eq('events.is_active', true)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return ((data ?? []) as unknown as CandidateRow[]).map(mapCandidate)
}

export async function fetchQuotaProducts(includeInactive = false): Promise<QuotaProduct[]> {
  let query = supabase
    .from('quota_products')
    .select('id, name, price, quota_amount, is_active, stock')
    .order('price', { ascending: true })

  if (!includeInactive) query = query.eq('is_active', true)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return ((data ?? []) as unknown as QuotaProductRow[])
    .filter((row) => includeInactive || !isSoldOut(row.stock))
    .map((row) => ({
      id: row.id,
      name: row.name,
      price: row.price,
      quota_amount: row.quota_amount,
      is_active: row.is_active,
      ...(includeInactive ? { stock: row.stock } : {}),
    }))
}
