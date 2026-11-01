import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useForgotPassword } from "@/hooks/useAuth";
import { forgotPasswordSchema } from "@/validations/auth";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const forgot = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = ({ email }) => {
    forgot.mutate(email, { onSuccess: () => setSentTo(email) });
  };

  if (sentTo) {
    return (
      <div>
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-spruce-100 text-spruce-700">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-semibold">Check your email</h1>
        <p className="mt-2 text-ink-600">
          If an account exists for <strong>{sentTo}</strong>, we sent a link to reset the password. The link expires in 20 minutes.
        </p>
        <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-spruce-700 hover:underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Reset your password</h1>
      <p className="mt-2 text-ink-500">Enter your email and we will send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <Button type="submit" size="lg" className="w-full" loading={forgot.isPending}>
          Send reset link
        </Button>
      </form>

      <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-spruce-700 hover:underline">
        Back to log in
      </Link>
    </>
  );
}
