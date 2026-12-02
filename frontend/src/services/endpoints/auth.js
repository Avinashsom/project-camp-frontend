import { api, unwrap } from "@/services/api/client";

// Register returns { createduser }, login returns { user, ... }.
// This accepts either shape.
const pickUser = (data) => data?.user ?? data?.createduser ?? data?.createdUser ?? null;

export const getCurrentUser = async () => {
  const data = unwrap(await api.post("/auth/current-user"));
  return pickUser(data) ?? data;
};

export const register = async ({ email, username, password, fullName }) => {
  const body = { email, username, password };
  if (fullName) body.fullName = fullName;
  return pickUser(unwrap(await api.post("/auth/register", body)));
};

export const login = async ({ email, password }) => {
  const user = pickUser(unwrap(await api.post("/auth/login", { email, password })));
  return user?._id ? user : getCurrentUser();
};

export const logout = async () => unwrap(await api.post("/auth/logout"));

export const changePassword = async ({ oldPassword, newPassword }) =>
  unwrap(await api.post("/auth/change-password", { oldPassword, newPassword }));

export const verifyEmail = async (token) =>
  unwrap(await api.get(`/auth/verify-email/${token}`));

export const resendVerification = async () =>
  unwrap(await api.post("/auth/resend-email-verification"));

export const forgotPassword = async (email) =>
  unwrap(await api.post("/auth/forgot-password", { email }));

export const resetPassword = async ({ token, newPassword }) =>
  unwrap(await api.post(`/auth/reset-password/${token}`, { newPassword }));
