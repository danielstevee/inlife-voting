import { supabase } from '../supabase'
import type { VoteMessage } from '../../types'

export async function fetchMessages(candidateId: string): Promise<VoteMessage[]> {
  const { data, error } = await supabase
    .from('vote_messages')
    .select('id, candidate_id, user_id, display_name, is_anonymous, message, created_at')
    .eq('candidate_id', candidateId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as VoteMessage[]
}

export async function deleteMessage(id: number): Promise<void> {
  const { error } = await supabase.rpc('delete_message', { p_id: id })
  if (error) throw new Error(error.message)
}

export type MyMessageItem = {
  id: number
  candidate_id: string
  candidate_name: string
  message: string
  is_anonymous: boolean
  created_at: string
}

type MyMessageRow = {
  id: number
  candidate_id: string
  message: string
  is_anonymous: boolean
  created_at: string
  candidates: { name: string } | { name: string }[] | null
}

export async function fetchMyMessages(): Promise<MyMessageItem[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw new Error(userError.message)
  const userId = userData.user?.id
  if (!userId) return []

  const { data, error } = await supabase
    .from('vote_messages')
    .select('id, candidate_id, message, is_anonymous, created_at, candidates(name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message)

  return ((data ?? []) as unknown as MyMessageRow[]).map((row) => {
    const rel = row.candidates
    const candidate = Array.isArray(rel) ? rel[0] : rel
    return {
      id: row.id,
      candidate_id: row.candidate_id,
      candidate_name: candidate?.name ?? 'Kandidat',
      message: row.message,
      is_anonymous: row.is_anonymous,
      created_at: row.created_at,
    }
  })
}
