import { useCallback, useEffect, useState } from 'react'
import type { Candidate, EventItem } from '../types'
import { fetchCandidates, fetchEvents } from '../lib/api/content'
import { candidates as mockCandidates, events as mockEvents } from '../lib/mock'

type ContentState = {
  events: EventItem[]
  candidates: Candidate[]
  loading: boolean
  usingMock: boolean
  error: string | null
  reload: () => void
}

export function useContent(): ContentState {
  const [events, setEvents] = useState<EventItem[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [usingMock, setUsingMock] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  const reload = useCallback(() => setTick((t) => t + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    Promise.all([fetchEvents(), fetchCandidates()])
      .then(([ev, cand]) => {
        if (!active) return
        setEvents(ev)
        setCandidates(cand)
        setUsingMock(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setEvents(mockEvents)
        setCandidates(mockCandidates)
        setUsingMock(true)
        setError(err instanceof Error ? err.message : 'Gagal memuat data')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tick])

  return { events, candidates, loading, usingMock, error, reload }
}
