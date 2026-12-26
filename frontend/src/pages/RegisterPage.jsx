import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input, PasswordInput } from "@/components/ui/Field";
import { useRegister } from "@/hooks/useAuth";
import { registerSchema } from "@/validations/auth";
import { applyServerErrors } from "@/utils/errors";
// Adjust this path if your auth service file lives elsewhere
import { isEmailNotVerifiedError } from "@/services/endpoints/auth";

// sent=1 tells the verify page that a code was just emailed (starts the resend countdown)
const verifyEmailPath = (email, sent = false) =>
  `/verify-email?email=${encodeURIComponent(email)}${sent ? "&sent=1" : ""}`;

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", username: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = ({ confirmPassword: _ignored, ...values }) => {
    registerUser.mutate(
      { ...values, fullName: values.fullName || undefined },
      {
        // The account exists but is not verified yet: continue with the emailed code
        onSuccess: () => navigate(verifyEmailPath(values.email, true), { replace: true }),
        onError: (error) => {
          // Email already registered but never verified: let them finish verifying
          if (isEmailNotVerifiedError(error)) {
            navigate(verifyEmailPath(values.email), { replace: true });
            return;
          }
          applyServerErrors(error, setError);
        },
      },
    );
  };

  return (
    <>
      <h1 className="text-3xl font-semibold">Create your account</h1>
      <p className="mt-2 text-ink-500">It takes a minute. We will email you a 6-digit code to verify your address.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input label="Full name (optional)" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <Input
          label="Username"
          autoComplete="username"
          hint="Letters, numbers and underscores. Saved in lowercase."
          error={errors.username?.message}
          {...register("username")}
        />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full" loading={registerUser.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-spruce-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}