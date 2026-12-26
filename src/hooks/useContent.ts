import { useCallback, useEffect, useState } from 'react'
import type { Candidate, EventItem } from '../types'
import { fetchCandidates, fetchEvents } from '../lib/api/content'

type ContentState = {
  events: EventItem[]
  candidates: Candidate[]
  loading: boolean
  error: string | null
  reload: () => void
}

export function useContent(): ContentState {
  const [events, setEvents] = useState<EventItem[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    Promise.all([fetchEvents(), fetchCandidates()])
      .then(([nextEvents, nextCandidates]) => {
        if (!active) return
        setEvents(nextEvents)
        setCandidates(nextCandidates)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Gagal memuat data')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tick])

  return { events, candidates, loading, error, reload }
}
