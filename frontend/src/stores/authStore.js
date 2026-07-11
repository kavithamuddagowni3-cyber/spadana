import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { API_URL } from '../config.js'

const isTokenExpired = (token) => {
  if (!token || typeof token !== 'string') return true

  const parts = token.split('.')
  if (parts.length < 2) return true

  try {
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    )

    if (!payload.exp) return false
    return Date.now() >= payload.exp * 1000
  } catch {
    return true
  }
}

const sanitizeAuthState = (state) => {
  if (!state?.token || isTokenExpired(state.token)) {
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      error: 'Session expired'
    }
  }

  return {
    user: state.user ?? null,
    token: state.token,
    isAuthenticated: Boolean(state.user),
    error: null
  }
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setAuth: (user, token) => {
        const isValidSession = Boolean(user) && Boolean(token) && !isTokenExpired(token)

        if (!isValidSession) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            error: 'Session expired'
          })
          return
        }

        set({
          user,
          token,
          isAuthenticated: true,
          error: null
        })
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          })
          
          const data = await response.json()
          
          if (!response.ok) {
            throw new Error(data.error || 'Login failed')
          }
          
          get().setAuth(data.user, data.token)
          set({ isLoading: false })
          
          return data
        } catch (error) {
          set({ error: error.message, isLoading: false })
          throw error
        }
      },

      register: async (name, email, password, role) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role })
          })
          
          const data = await response.json()
          
          if (!response.ok) {
            throw new Error(data.error || 'Registration failed')
          }
          
          get().setAuth(data.user, data.token)
          set({ isLoading: false })
          
          return data
        } catch (error) {
          set({ error: error.message, isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false,
          error: null 
        })
      },

      fetchUser: async () => {
        const { token } = get()
        if (!token) return null
        
        try {
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            const message = errorData.error || errorData.message || 'Session expired'
            set({ error: message })
            get().logout()
            throw new Error(message)
          }
          
          const data = await response.json()
          set({ user: data.user, error: null, isAuthenticated: true })
          return data.user
        } catch (error) {
          get().logout()
          return null
        }
      },

      updateRole: (newRole) => {
        set({ 
          user: { ...get().user, role: newRole }
        })
      },

      updateUser: (updatedUser) => {
        set({ user: updatedUser })
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'spandan-auth',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        const sanitized = sanitizeAuthState(state)
        state.user = sanitized.user
        state.token = sanitized.token
        state.isAuthenticated = sanitized.isAuthenticated
        state.error = sanitized.error
      }
    }
  )
)

export default useAuthStore