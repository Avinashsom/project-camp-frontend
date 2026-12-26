import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useResendVerification, useVerifyEmail } from "@/hooks/useAuth";

const RESEND_COOLDOWN_SECONDS = 60;

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || fallback;

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email");
  // Register adds &sent=1 because a code was just emailed. When the person arrives
  // from the login page no code was sent, so resend must be available immediately.
  const justSent = searchParams.get("sent") === "1";

  const verify = useVerifyEmail();
  const resend = useResendVerification();

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(justSent ? RESEND_COOLDOWN_SECONDS : 0);

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // No email in the URL: nothing to verify, send them back to register
  if (!email) return <Navigate to="/register" replace />;

  const handleChange = (e) => {
    // digits only, max 6
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    setError("");
    verify.mutate(
      { email, otp },
      {
        onSuccess: () => navigate("/login", { replace: true }),
        onError: (err) => setError(getErrorMessage(err, "Verification failed. Please try again.")),
      },
    );
  };

  const handleResend = () => {
    setError("");
    resend.mutate(
      { email },
      {
        onSuccess: () => {
          setOtp("");
          setCooldown(RESEND_COOLDOWN_SECONDS);
        },
        onError: (err) => setError(getErrorMessage(err, "Could not resend the code. Try again later.")),
      },
    );
  };

  return (
    <div className="w-full">
      <h1 className="text-2xl font-semibold text-slate-900">Verify your email</h1>
      <p className="mt-2 text-sm text-slate-600">
        Enter the 6-digit code we emailed to <span className="font-medium">{email}</span> to
        activate your account. The code expires in 10 minutes.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="otp" className="block text-sm font-medium text-slate-700">
            Verification code
          </label>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={otp}
            onChange={handleChange}
            placeholder="123456"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-xl tracking-[0.5em] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={verify.isPending || otp.length !== 6}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {verify.isPending ? "Verifying..." : "Verify email"}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resend.isPending}
          className="font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
        >
          {resend.isPending
            ? "Sending..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </button>
        <Link to="/login" className="text-slate-600 hover:underline">
          Back to login
        </Link>
      </div>
    </div>
  );
}