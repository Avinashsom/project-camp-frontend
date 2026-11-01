import { create } from "zustand";
import * as authApi from "@/services/endpoints/auth";

// status: "idle" (not checked yet) | "loading" | "authenticated" | "unauthenticated"
export const useAuthStore = create((set, get) => ({
  user: null,
  status: "idle",

  setUser: (user) => set({ user, status: "authenticated" }),
  clear: () => set({ user: null, status: "unauthenticated" }),

  // Called once when the app starts. The cookie decides if we are logged in.
  bootstrap: async () => {
    if (get().status !== "idle") return;
    set({ status: "loading" });
    try {
      const user = await authApi.getCurrentUser();
      set({ user, status: "authenticated" });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },

  refreshUser: async () => {
    try {
      const user = await authApi.getCurrentUser();
      set({ user, status: "authenticated" });
    } catch {
      /* the interceptor already handles expired sessions */
    }
  },
}));
