import { useAuthStore } from "../store/authStore.js";

export function useAuth() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearSession = useAuthStore((state) => state.clearSession);
  return { token, user, isAuthenticated, signOut: clearSession };
}
