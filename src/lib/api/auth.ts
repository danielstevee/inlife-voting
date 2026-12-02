import { isSupabaseConfigured, supabase } from '../supabase'

export type Role = 'penonton' | 'peserta' | 'admin'

export type Profile = {
  id: string
  full_name: string
  role: Role
}

export type RegisterPayload = {
  email: string
  password: string
  fullName: string
  role: Exclude<Role, 'admin'>
}

function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.')
  }
}

export async function signIn(email: string, password: string) {
  assertConfigured()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
}

export async function signUp({ email, password, fullName, role }: RegisterPayload) {
  assertConfigured()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  })
  if (error) throw new Error(error.message)
}

export async function signOut() {
  if (!isSupabaseConfigured) return
  await supabase.auth.signOut()
}

export async function resendConfirmation(email: string) {
  assertConfigured()
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  if (error) throw new Error(error.message)
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Profile | null) ?? null
}
