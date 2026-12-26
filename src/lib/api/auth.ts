import { supabase } from '../supabase'
import type { Role } from '../../types'

export type { Role }

export type Profile = {
  id: string
  full_name: string
  role: Role
}

export type RegisterPayload = {
  email: string
  password: string
  fullName: string
  role: Role
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function validate(email: string, password: string) {
  if (!normalizeEmail(email)) throw new Error('Email wajib diisi.')
  if (password.length < 6) throw new Error('Password minimal 6 karakter.')
}

function translateAuthError(message: string) {
  const msg = message.toLowerCase()
  if (msg.includes('invalid login credentials')) return 'Email atau password salah.'
  if (msg.includes('email not confirmed')) return 'Email belum dikonfirmasi. Cek kotak masuk email kamu.'
  if (msg.includes('user already registered')) return 'Email sudah terdaftar. Silakan masuk.'
  if (msg.includes('password should be at least')) return 'Password minimal 6 karakter.'
  return message
}

export async function signIn(email: string, password: string) {
  validate(email, password)
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  })
  if (error) throw new Error(translateAuthError(error.message))
}

export async function signUp({ email, password, fullName, role }: RegisterPayload) {
  validate(email, password)
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        role,
      },
    },
  })
  if (error) throw new Error(translateAuthError(error.message))
  if (!data.session) {
    throw new Error('Pendaftaran berhasil. Cek email kamu untuk verifikasi sebelum masuk.')
  }
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Profile | null) ?? null
}
