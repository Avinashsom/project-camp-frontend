import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/constants";
import * as authApi from "@/services/endpoints/auth";
import * as healthApi from "@/services/endpoints/health";

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => setUser(user),
    meta: { successMessage: "Welcome back" },
  });
}

export function useRegister() {
  // Registering does not log the person in: they must verify their email first
  return useMutation({
    mutationFn: authApi.register,
    meta: { successMessage: "Account created. We sent a 6-digit code to your email." },
  });
}

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  return useMutation({
    mutationFn: authApi.logout,
    // Even if the request fails, the person asked to leave: clear local state
    onSettled: () => {
      clear();
      queryClient.clear();
    },
    meta: { silent: true },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: authApi.changePassword,
    meta: { successMessage: "Password changed" },
  });
}

// Public endpoint: takes { email }
export function useResendVerification() {
  return useMutation({
    mutationFn: authApi.resendVerification,
    meta: { successMessage: "A new code has been sent to your email." },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authApi.forgotPassword });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authApi.resetPassword,
    meta: { successMessage: "Password reset. You can log in now." },
  });
}

// Was a query using the URL token. Now a mutation: call .mutate({ email, otp })
export function useVerifyEmail() {
  return useMutation({
    mutationFn: authApi.verifyEmail,
    meta: { successMessage: "Email verified. You can now log in." },
  });
}

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: healthApi.checkHealth,
    refetchInterval: 60 * 1000,
    retry: false,
  });
}