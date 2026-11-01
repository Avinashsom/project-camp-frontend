import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/store/authStore";
import ErrorBoundary from "@/components/ErrorBoundary";
import AppRoutes from "@/routes";

export default function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap);

  // Ask the backend who is logged in (the cookie decides)
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { borderRadius: "10px", background: "#12202B", color: "#fff", fontSize: "14px" },
            success: { iconTheme: { primary: "#43A38C", secondary: "#fff" } },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
