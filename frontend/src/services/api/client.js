import axios from "axios";

// Relative by default so the Vite dev proxy handles it (see vite.config.js)
const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export const api = axios.create({
  baseURL,
  withCredentials: true, // the backend keeps tokens in httpOnly cookies
  timeout: 30000,
  headers: { Accept: "application/json" },
});

// Every backend success response looks like { statusCode, data, message, success }
export const unwrap = (response) => response.data?.data;

let unauthorizedHandler = null;
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

// These calls must never trigger a token refresh
const NO_REFRESH = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh-token",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/resend-email-verification",
];

// If several requests fail at once, only one refresh call is made
let refreshPromise = null;
const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = api.post("/auth/refresh-token").finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";
    const skip = !original || original._retry || NO_REFRESH.some((p) => url.includes(p));

    // Only 401 triggers a refresh. A 403 (for example "email not verified")
    // passes straight through to the caller.
    if (error.response?.status !== 401 || skip) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      await refreshSession();
      return api(original); // run the original request again with the new cookie
    } catch {
      error.sessionExpired = true;
      unauthorizedHandler?.();
      return Promise.reject(error);
    }
  },
);
