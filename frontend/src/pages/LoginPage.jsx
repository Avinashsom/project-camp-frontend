import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input, PasswordInput } from "@/components/ui/Field";
import { useLogin } from "@/hooks/useAuth";
import { loginSchema } from "@/validations/auth";
import { applyServerErrors } from "@/utils/errors";
import { isEmailNotVerifiedError } from "@/services/endpoints/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = (values) => {
    login.mutate(values, {
      onSuccess: () => navigate(location.state?.from?.pathname || "/projects", { replace: true }),
      onError: (error) => {
        if (isEmailNotVerifiedError(error)) {
          navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, { replace: true });
          return;
        }
        applyServerErrors(error, setError);
      },
    });
  };

  return (
    <>
      <h1 className="text-3xl font-semibold">Log in</h1>
      <p className="mt-2 text-ink-500">Pick up where you left off.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold text-spruce-700 hover:underline">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-600">
        New to Project Camp?{" "}
        <Link to="/register" className="font-semibold text-spruce-700 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
