import { supabase } from '../supabase'

export type VoteHistoryItem = {
  id: number
  candidate_id: string
  candidate_name: string
  candidate_image: string
  amount: number
  created_at: string
}

type VoteLogRow = {
  id: number
  candidate_id: string
  amount: number
  created_at: string
  candidates: { name: string; image: string } | { name: string; image: string }[] | null
}

export async function fetchMyVoteHistory(): Promise<VoteHistoryItem[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw new Error(userError.message)
  const userId = userData.user?.id
  if (!userId) return []

  const { data, error } = await supabase
    .from('vote_logs')
    .select('id, candidate_id, amount, created_at, candidates(name, image)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message)

  return ((data ?? []) as unknown as VoteLogRow[]).map((row) => {
    const rel = row.candidates
    const candidate = Array.isArray(rel) ? rel[0] : rel
    return {
      id: row.id,
      candidate_id: row.candidate_id,
      candidate_name: candidate?.name ?? 'Kandidat',
      candidate_image: candidate?.image ?? '',
      amount: row.amount,
      created_at: row.created_at,
    }
  })
}

export type VoteMessageInput = {
  displayName?: string
  message?: string
  isAnonymous?: boolean
}

export async function castVote(candidateId: string, amount: number, input?: VoteMessageInput): Promise<void> {
  if (!Number.isInteger(amount) || amount < 1) throw new Error('Jumlah vote tidak valid.')
  const message = input?.message?.trim() || undefined
  const { error } = await supabase.rpc('cast_vote', {
    p_candidate_id: candidateId,
    p_amount: amount,
    p_display_name: message ? input?.displayName?.trim() || null : null,
    p_message: message ?? null,
    p_is_anonymous: message ? Boolean(input?.isAnonymous) : false,
  })
  if (error) throw new Error(error.message)
}
