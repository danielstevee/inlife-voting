export type VoteMessage = {
  id: number
  candidate_id: string
  user_id: string
  display_name: string | null
  is_anonymous: boolean
  message: string
  created_at: string
}

export type EventCategory = 'tim' | 'peserta'

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  tim: 'Tim Terbaik',
  peserta: 'Peserta Terbaik',
}

export type Role = 'penonton' | 'peserta' | 'admin'

export type Candidate = {
  id: string
  eventId: string
  category: EventCategory
  name: string
  team?: string
  image: string
  votes: number
  bio?: string
}

export type EventDay = {
  id: string
  label: string
  date: string
  price: number
  stock?: number | null
}

export type EventItem = {
  id: string
  slug: string
  title: string
  location: string
  image: string
  description: string
  days: EventDay[]
}

export type QuotaProduct = {
  id: string
  name: string
  price: number
  quota_amount: number
  is_active?: boolean
  stock?: number | null
}
