export type EventCategory = 'tim' | 'peserta'

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  tim: 'Tim Terbaik',
  peserta: 'Peserta Terbaik',
}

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
