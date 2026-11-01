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
  return useMutation({
    mutationFn: authApi.register,
    meta: { successMessage: "Account created. Check your email to verify your address." },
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

export function useResendVerification() {
  return useMutation({
    mutationFn: authApi.resendVerification,
    meta: { successMessage: "Verification email sent. Check your inbox." },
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

export function useVerifyEmail(token) {
  return useQuery({
    queryKey: ["verify-email", token],
    queryFn: () => authApi.verifyEmail(token),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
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
