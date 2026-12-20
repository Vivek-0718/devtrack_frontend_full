import axios from "axios";
import { useAuthStore } from "../store/authStore.js";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall =
      url.includes("/api/auth/login") || url.includes("/api/auth/me");
    if (error.response?.status === 401 && !isAuthCall) {
      useAuthStore.getState().clearSession();
    }
    return Promise.reject(error);
  },
);

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes("/api/auth/login")
    ) {
      useAuthStore.getState().clearSession();
    }
    return Promise.reject(error);
  },
);

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  if (!["get", "head", "options"].includes(method)) {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    if (match) config.headers["X-XSRF-TOKEN"] = decodeURIComponent(match[1]);
  }
  return config;
});

export function getApiError(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data && typeof data === "object") {
    const values = Object.values(data).filter(
      (value) => typeof value === "string" && value.trim(),
    );
    if (values.length) return [...new Set(values)].join(" ");
    if (typeof data.message === "string") return data.message;
    if (typeof data.error === "string") return data.error;
  }
  if (error?.code === "ERR_NETWORK")
    return "Cannot reach the DevTrack API. Check that the backend is running.";
  if (error?.code === "ECONNABORTED")
    return "The request timed out. Please try again.";
  return fallback;
}
