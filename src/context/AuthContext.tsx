import type { Session, User } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchProfile, signIn as apiSignIn, signOut as apiSignOut, signUp as apiSignUp } from '../lib/api/auth'
import type { Profile, RegisterPayload } from '../lib/api/auth'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type AuthContextValue = {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (payload: RegisterPayload) => Promise<{ hasSession: boolean }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const user = session?.user ?? null

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const p = await fetchProfile(userId)
      setProfile(p)
    } catch {
      setProfile(null)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id)
  }, [user, loadProfile])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      if (data.session?.user) {
        loadProfile(data.session.user.id).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession?.user) {
        loadProfile(nextSession.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(
    async (email: string, password: string) => {
      await apiSignIn(email, password)
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
      if (data.session?.user) await loadProfile(data.session.user.id)
    },
    [loadProfile],
  )

  const signUp = useCallback(
    async (payload: RegisterPayload) => {
      await apiSignUp(payload)
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
      if (data.session?.user) await loadProfile(data.session.user.id)
      return { hasSession: Boolean(data.session) }
    },
    [loadProfile],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut: apiSignOut,
      refreshProfile,
    }),
    [session, user, profile, loading, signIn, signUp, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
