import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchProfile, signIn as apiSignIn, signOut as apiSignOut, signUp as apiSignUp } from '../lib/api/auth'
import type { Profile, RegisterPayload } from '../lib/api/auth'
import { supabase } from '../lib/supabase'

type DummyUser = {
  id: string
  email: string
}

type AuthContextValue = {
  user: DummyUser | null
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
  const [user, setUser] = useState<DummyUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const next = await fetchProfile(userId)
      setProfile(next)
    } catch {
      setProfile(null)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id)
  }, [user, loadProfile])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data.session?.user
      if (!active) return
      if (!sessionUser) {
        setLoading(false)
        return
      }
      setUser({ id: sessionUser.id, email: sessionUser.email ?? '' })
      await loadProfile(sessionUser.id)
      if (active) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user
      if (!sessionUser) {
        setUser(null)
        setProfile(null)
        return
      }
      setUser({ id: sessionUser.id, email: sessionUser.email ?? '' })
      setTimeout(() => {
        void loadProfile(sessionUser.id)
      }, 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(
    async (email: string, password: string) => {
      await apiSignIn(email, password)
      const { data } = await supabase.auth.getSession()
      const sessionUser = data.session?.user
      if (!sessionUser) return
      setUser({ id: sessionUser.id, email: sessionUser.email ?? '' })
      await loadProfile(sessionUser.id)
    },
    [loadProfile],
  )

  const signUp = useCallback(
    async (payload: RegisterPayload) => {
      await apiSignUp(payload)
      const { data } = await supabase.auth.getSession()
      const sessionUser = data.session?.user
      if (!sessionUser) return { hasSession: false }
      setUser({ id: sessionUser.id, email: sessionUser.email ?? '' })
      await loadProfile(sessionUser.id)
      return { hasSession: true }
    },
    [loadProfile],
  )

  const signOut = useCallback(async () => {
    await apiSignOut()
    setUser(null)
    setProfile(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      configured: true,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [user, profile, loading, signIn, signUp, signOut, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
