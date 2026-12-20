import { authService } from "./authService.js";
import { useAuthStore } from "../../../store/authStore.js";

export async function login(credentials) {
  const user = await authService.login(credentials);
  useAuthStore.getState().setSession({ user });
  return user;
}

export async function logout() {
  try {
    await authService.logout();
  } catch (e) {
    console.warn("logout request failed", e);
  } finally {
    useAuthStore.getState().clearSession();
  }
}

export async function restoreSession() {
  try {
    const user = await authService.me();
    useAuthStore.getState().setSession({ user });
  } catch (e) {
    console.error("restoreSession failed", e); // remove once it works
    useAuthStore.getState().clearSession();
  }
}
