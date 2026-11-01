import toast from "react-hot-toast";
import { setUnauthorizedHandler } from "@/services/api/client";
import { useAuthStore } from "@/store/authStore";
import { queryClient } from "@/lib/queryClient";

// When a token cannot be refreshed, wipe local state. The route guards then
// send the person to the login page.
export function registerSessionHandler() {
  setUnauthorizedHandler(() => {
    const { status, clear } = useAuthStore.getState();
    const wasLoggedIn = status === "authenticated";
    clear();
    queryClient.clear();
    if (wasLoggedIn) {
      toast.error("Your session has expired. Please log in again.", { id: "session-expired" });
    }
  });
}
