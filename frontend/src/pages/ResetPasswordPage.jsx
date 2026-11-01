import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/Field";
import { useResetPassword } from "@/hooks/useAuth";
import { resetPasswordSchema } from "@/validations/auth";

export default function ResetPasswordPage() {
  const { resetToken } = useParams();
  const navigate = useNavigate();
  const reset = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: "", confirmPassword: "" } });

  const onSubmit = ({ newPassword }) => {
    reset.mutate({ token: resetToken, newPassword }, { onSuccess: () => navigate("/login", { replace: true }) });
  };

  return (
    <>
      <h1 className="text-3xl font-semibold">Choose a new password</h1>
      <p className="mt-2 text-ink-500">Pick something you have not used before.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full" loading={reset.isPending}>
          Reset password
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-600">
        Link expired?{" "}
        <Link to="/forgot-password" className="font-semibold text-spruce-700 hover:underline">
          Request a new one
        </Link>
      </p>
    </>
  );
}
