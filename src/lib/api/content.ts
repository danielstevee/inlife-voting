import type { Candidate, EventItem } from '../../types'
import { candidates as mockCandidates, events as mockEvents } from '../mock'
import { formatDate } from '../format'
import { isSupabaseConfigured, supabase } from '../supabase'

type DbDay = {
  id: string
  day_number: number
  date: string | null
  price: number
}

type DbEvent = {
  id: string
  title: string
  slug: string
  description: string | null
  poster_url: string | null
  location: string | null
  event_days: DbDay[]
}

type DbCandidate = {
  id: string
  event_id: string
  category: 'tim' | 'peserta'
  name: string
  photo_url: string | null
  bio: string | null
  vote_count: number
}

function mapEvent(row: DbEvent): EventItem {
  const days = [...(row.event_days ?? [])]
    .sort((a, b) => a.day_number - b.day_number)
    .map((d) => ({
      id: d.id,
      label: `Hari ${d.day_number}`,
      date: formatDate(d.date),
      price: d.price,
    }))

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location ?? '',
    image: row.poster_url ?? '',
    description: row.description ?? '',
    days,
  }
}

function mapCandidate(row: DbCandidate): Candidate {
  return {
    id: row.id,
    eventId: row.event_id,
    category: row.category,
    name: row.name,
    team: row.bio || undefined,
    image: row.photo_url ?? '',
    votes: row.vote_count,
    bio: row.bio ?? undefined,
  }
}

export async function fetchEvents(): Promise<EventItem[]> {
  if (!isSupabaseConfigured) return mockEvents
  const { data, error } = await supabase
    .from('events')
    .select('id,title,slug,description,poster_url,location,event_days(id,day_number,date,price)')
    .eq('is_active', true)
    .order('title')
  if (error) throw new Error(error.message)
  return (data as DbEvent[]).map(mapEvent)
}

export async function fetchCandidates(): Promise<Candidate[]> {
  if (!isSupabaseConfigured) return mockCandidates
  const { data, error } = await supabase
    .from('candidates')
    .select('id,event_id,category,name,photo_url,bio,vote_count')
    .eq('is_active', true)
    .order('vote_count', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as DbCandidate[]).map(mapCandidate)
}
