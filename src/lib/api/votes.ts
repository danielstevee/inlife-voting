import { isSupabaseConfigured, supabase } from '../supabase'

export async function castVote(candidateId: string, amount: number): Promise<void> {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi')
  const { error } = await supabase.rpc('cast_vote', {
    p_candidate_id: candidateId,
    p_amount: amount,
  })
  if (error) throw new Error(error.message)
}
