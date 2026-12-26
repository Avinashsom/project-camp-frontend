import { api, unwrap } from "@/services/api/client";

// Register returns { createduser }, login returns { user, ... }.
// This accepts either shape.
const pickUser = (data) => data?.user ?? data?.createduser ?? data?.createdUser ?? null;

// The backend adds { code: "EMAIL_NOT_VERIFIED", email } to the errors array
// of the 403 (login) and 409 (register) responses for unverified accounts.
const hasErrorCode = (err, code) =>
  Array.isArray(err?.response?.data?.errors) &&
  err.response.data.errors.some((e) => e?.code === code);

// Use this in the catch of login/register to decide whether to go to /verify-email.
export const isEmailNotVerifiedError = (err) =>
  err?.response?.status === 403 || hasErrorCode(err, "EMAIL_NOT_VERIFIED");

// Backend route is GET (changed from POST)
export const getCurrentUser = async () => {
  const data = unwrap(await api.get("/auth/current-user"));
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

// OTP verification: public endpoints, the email identifies the account
export const verifyEmail = async ({ email, otp }) =>
  unwrap(await api.post("/auth/verify-email", { email, otp }));

export const resendVerification = async ({ email }) =>
  unwrap(await api.post("/auth/resend-email-verification", { email }));

export const forgotPassword = async (email) =>
  unwrap(await api.post("/auth/forgot-password", { email }));

export const resetPassword = async ({ token, newPassword }) =>
  unwrap(await api.post(`/auth/reset-password/${token}`, { newPassword }));
