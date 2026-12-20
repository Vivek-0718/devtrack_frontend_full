import { api } from '../../../services/api.js'
export function normalizeUser(user) {
  const roleClaim =
    user?.role ?? user?.roles?.[0] ?? user?.authorities?.[0] ?? "UNKNOWN";
  const rawRole = Array.isArray(roleClaim) ? roleClaim[0] : roleClaim;
  return {
    id: user?.id ?? user?.userId ?? null,
    name: user?.name ?? user?.fullName ?? "DevTrack user",
    email: user?.email ?? "",
    role: String(rawRole)
      .replace(/^ROLE_/, "")
      .toUpperCase(),
  };
}

export const authService = {
  // Server sets the jwt cookie and returns the user (no token in the body)
  async login(credentials) {
    const { data } = await api.post("/api/auth/login", credentials);
    return normalizeUser(data);
  },

  async register(values) {
    const { data } = await api.post("/api/auth/register", values);
    return normalizeUser(data);
  },

  // Restores the session on page load; 401 if the cookie is missing or expired
  async me() {
    const { data } = await api.get("/api/auth/me");
    return normalizeUser(data);
  },

  // Server clears the cookie (JS can't delete an HttpOnly cookie)
  async logout() {
    await api.post("/api/auth/logout");
  },
};


function decodePayload(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '='))
    return JSON.parse(decodeURIComponent(Array.from(decoded, (char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`).join('')))
  } catch {
    return {}
  }
}

export function userFromToken(token) {
  const claims = decodePayload(token)
  const email = claims.email || claims.sub || ''
  const roleClaim = claims.role || claims.roles || claims.authorities || 'UNKNOWN'
  const rawRole = Array.isArray(roleClaim) ? roleClaim[0] : roleClaim
  return {
    id: claims.userId || claims.id || null,
    name: claims.name || claims.fullName || null,
    email,
    role: String(rawRole).replace(/^ROLE_/, '').toUpperCase(),
  }
}

export function getRegisteredUser(user) {
  return {
    id: user?.id || null,
    name: user?.name || 'DevTrack user',
    email: user?.email || '',
    role: user?.role ? String(user.role).replace(/^ROLE_/, '').toUpperCase() : 'UNKNOWN',
  }
}
