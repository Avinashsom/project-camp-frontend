import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/ui/Feedback";
import { useAuthStore } from "@/store/authStore";

// Only logged-in people can enter
export function ProtectedRoute() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === "idle" || status === "loading") return <FullPageLoader />;
  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

// Login, register and password pages are for logged-out people
export function GuestRoute() {
  const status = useAuthStore((s) => s.status);

  if (status === "idle" || status === "loading") return <FullPageLoader />;
  if (status === "authenticated") return <Navigate to="/projects" replace />;
  return <Outlet />;
}
