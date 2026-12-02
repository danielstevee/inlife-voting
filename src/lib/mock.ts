import type { Candidate, EventItem } from '../types'

export const events: EventItem[] = [
  {
    id: 'e1',
    slug: 'lomba-paskibra',
    title: 'Lomba Paskibra Nasional 2026',
    location: 'Surabaya, Jawa Timur',
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
    description: 'Ajang bergengsi baris-berbaris tingkat nasional. Pilih tim dan peserta terbaik favoritmu.',
    days: [
      { id: 'e1d1', label: 'Hari 1 - Penyisihan', date: '1 Nov 2026', price: 25000 },
      { id: 'e1d2', label: 'Hari 2 - Semifinal', date: '2 Nov 2026', price: 25000 },
      { id: 'e1d3', label: 'Hari 3 - Final', date: '3 Nov 2026', price: 35000 },
    ],
  },
  {
    id: 'e2',
    slug: 'mobile-legends',
    title: 'Mobile Legends Campus Championship',
    location: 'Bandung, Jawa Barat',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    description: 'Turnamen esports antar kampus. Dukung tim dan MVP terbaik sepanjang babak final.',
    days: [
      { id: 'e2d1', label: 'Hari 1 - Grup Stage', date: '8 Nov 2026', price: 20000 },
      { id: 'e2d2', label: 'Hari 2 - Grand Final', date: '9 Nov 2026', price: 30000 },
    ],
  },
  {
    id: 'e3',
    slug: 'futsal',
    title: 'Futsal League antar Fakultas',
    location: 'Malang, Jawa Timur',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    description: 'Liga futsal seru antar fakultas. Tentukan tim dan pemain terbaik musim ini.',
    days: [
      { id: 'e3d1', label: 'Hari 1 - Fase Grup', date: '15 Nov 2026', price: 20000 },
      { id: 'e3d2', label: 'Hari 2 - Semifinal & Final', date: '16 Nov 2026', price: 30000 },
    ],
  },
]

export const candidates: Candidate[] = [
  { id: 'e1t1', eventId: 'e1', category: 'tim', name: 'Tim Garuda', team: 'Paskibra SMAN 1', image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80', votes: 1240 },
  { id: 'e1t2', eventId: 'e1', category: 'tim', name: 'Tim Rajawali', team: 'Paskibra SMAN 5', image: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80', votes: 980 },
  { id: 'e1t3', eventId: 'e1', category: 'tim', name: 'Tim Elang', team: 'Paskibra SMA 2', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80', votes: 870 },
  { id: 'e1p1', eventId: 'e1', category: 'peserta', name: 'Nadia Putri', team: 'Tim Garuda', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80', votes: 1432 },
  { id: 'e1p2', eventId: 'e1', category: 'peserta', name: 'Raka Pratama', team: 'Tim Rajawali', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80', votes: 1105 },
  { id: 'e1p3', eventId: 'e1', category: 'peserta', name: 'Sinta Dewi', team: 'Tim Elang', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80', votes: 940 },

  { id: 'e2t1', eventId: 'e2', category: 'tim', name: 'EVOS Legacy', team: 'EVOS Esports', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=600&q=80', votes: 2100 },
  { id: 'e2t2', eventId: 'e2', category: 'tim', name: 'RRQ Hoshi', team: 'RRQ', image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=600&q=80', votes: 1980 },
  { id: 'e2t3', eventId: 'e2', category: 'tim', name: 'Onic Esports', team: 'ONIC', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80', votes: 1750 },
  { id: 'e2p1', eventId: 'e2', category: 'peserta', name: 'Reza Arap', team: 'EVOS Legacy', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80', votes: 1320 },
  { id: 'e2p2', eventId: 'e2', category: 'peserta', name: 'Dimas Wijaya', team: 'RRQ Hoshi', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80', votes: 1180 },

  { id: 'e3t1', eventId: 'e3', category: 'tim', name: 'Garuda FC', team: 'Fakultas Teknik', image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=600&q=80', votes: 760 },
  { id: 'e3t2', eventId: 'e3', category: 'tim', name: 'Bintang FC', team: 'Fakultas Ekonomi', image: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=600&q=80', votes: 690 },
  { id: 'e3p1', eventId: 'e3', category: 'peserta', name: 'Fajar Nugroho', team: 'Garuda FC', image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=600&q=80', votes: 540 },
  { id: 'e3p2', eventId: 'e3', category: 'peserta', name: 'Bayu Saputra', team: 'Bintang FC', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', votes: 505 },
]

export function getEventBySlug(slug: string) {
  return events.find((e) => e.slug === slug)
}

export function candidatesByEvent(eventId: string, category?: Candidate['category']) {
  return candidates.filter((c) => c.eventId === eventId && (!category || c.category === category))
}
