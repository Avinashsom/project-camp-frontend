import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { Spinner } from "@/components/ui/Feedback";
import { useVerifyEmail } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { getErrorMessage } from "@/utils/errors";

export default function VerifyEmailPage() {
  const { verificationToken } = useParams();
  const { isLoading, isSuccess, error } = useVerifyEmail(verificationToken);
  const status = useAuthStore((s) => s.status);
  const refreshUser = useAuthStore((s) => s.refreshUser);

  // If the person is logged in, update their profile so the warning banner goes away
  useEffect(() => {
    if (isSuccess && status === "authenticated") refreshUser();
  }, [isSuccess, status, refreshUser]);

  const continueTo = status === "authenticated" ? "/projects" : "/login";
  const continueLabel = status === "authenticated" ? "Go to your projects" : "Log in";

  if (isLoading) {
    return (
      <div className="flex flex-col items-start gap-3" role="status">
        <Spinner className="h-7 w-7" />
        <p className="text-ink-600">Verifying your email address...</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div>
        <CheckCircle2 className="mb-4 h-10 w-10 text-spruce-600" aria-hidden="true" />
        <h1 className="text-3xl font-semibold">Email verified</h1>
        <p className="mt-2 text-ink-600">Thanks. Your email address is confirmed.</p>
        <Link to={continueTo} className="mt-6 inline-block text-sm font-semibold text-spruce-700 hover:underline">
          {continueLabel}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <XCircle className="mb-4 h-10 w-10 text-red-500" aria-hidden="true" />
      <h1 className="text-3xl font-semibold">We could not verify your email</h1>
      <p className="mt-2 text-ink-600">{getErrorMessage(error)}</p>
      <p className="mt-2 text-sm text-ink-500">
        Log in and use "Send verification email" at the top of the page to get a fresh link.
      </p>
      <Link to={continueTo} className="mt-6 inline-block text-sm font-semibold text-spruce-700 hover:underline">
        {continueLabel}
      </Link>
    </div>
  );
}
