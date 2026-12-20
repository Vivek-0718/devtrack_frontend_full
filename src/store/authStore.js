import { create } from "zustand";

// The JWT lives in an HttpOnly cookie set by the server, so JavaScript never
// sees it. The store only keeps the user. On page load, call /api/auth/me
// to restore the session from the cookie.
export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  initialized: false,

  setSession: ({ user }) =>
    set({ user, isAuthenticated: Boolean(user), initialized: true }),

  clearSession: () =>
    set({ user: null, isAuthenticated: false, initialized: true }),
}));
