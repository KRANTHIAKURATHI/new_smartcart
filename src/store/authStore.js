import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,      // auth loading
  profileLoading: true, // profile loading — separate flag
  error: null,

  initialize: async () => {
    set({ loading: true, profileLoading: true })
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        set({ session, user: session.user, loading: false })
        // fetch profile THEN clear profileLoading
        await get().fetchProfile(session.user.id)
      } else {
        set({ loading: false, profileLoading: false })
      }
    } catch (err) {
      set({ error: err.message, loading: false, profileLoading: false })
    }

    // Listen for future auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        set({ session, user: session.user, loading: false })
        await get().fetchProfile(session.user.id)
      } else if (event === 'SIGNED_OUT') {
        set({ user: null, profile: null, session: null, loading: false, profileLoading: false })
      }
    })
  },

  fetchProfile: async (userId) => {
    set({ profileLoading: true })
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('fetchProfile error:', error)
        set({ profile: null, profileLoading: false })
        return
      }
      set({ profile: data, profileLoading: false })
    } catch (err) {
      console.error('fetchProfile exception:', err)
      set({ profileLoading: false })
    }
  },

  signUp: async (email, password, role = 'USER') => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role } },
      })
      if (error) throw error

      if (data.user) {
        // upsert so duplicate signups don't crash
        const { error: profileError } = await supabase
          .from('users')
          .upsert({ id: data.user.id, email, role }, { onConflict: 'id' })
        if (profileError) throw profileError
      }

      return { data, error: null }
    } catch (err) {
      set({ error: err.message })
      return { data: null, error: err.message }
    } finally {
      set({ loading: false })
    }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      set({ error: err.message })
      return { data: null, error: err.message }
    } finally {
      set({ loading: false })
    }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, profile: null, session: null, loading: false, profileLoading: false })
  },

  // Reactive getters — read directly from state, not closures
  isAdmin: () => get().profile?.role === 'ADMIN',
  isStaff: () => ['STAFF', 'ADMIN'].includes(get().profile?.role),
}))
