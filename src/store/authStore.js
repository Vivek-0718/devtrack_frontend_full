import { create } from 'zustand'

// Keep bearer credentials in memory only. The current API has no refresh or
// HttpOnly-cookie endpoint, so a page reload intentionally requires sign-in.
export const useAuthStore = create((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  setSession: ({ token, user }) => set({ token, user, isAuthenticated: Boolean(token) }),
  clearSession: () => set({ token: null, user: null, isAuthenticated: false }),
}))
