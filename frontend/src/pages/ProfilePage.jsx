import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, MailWarning } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/Feedback";
import { useAuthStore } from "@/store/authStore";
import { useChangePassword, useLogout, useResendVerification } from "@/hooks/useAuth";
import { changePasswordSchema } from "@/validations/auth";
import { applyServerErrors } from "@/utils/errors";
import { displayName, formatDate } from "@/utils/format";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const changePassword = useChangePassword();
  const resend = useResendVerification();
  const logout = useLogout();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = ({ oldPassword, newPassword }) => {
    changePassword.mutate(
      { oldPassword, newPassword },
      {
        onSuccess: () => reset(),
        onError: (error) => applyServerErrors(error, setError),
      },
    );
  };

  return (
    <>
      <PageHeader title="Profile" description="Your account details and security." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-ink-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar user={user} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold">{displayName(user)}</h2>
              <p className="truncate text-ink-500">@{user?.username}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="text-ink-500">Email</dt>
              <dd className="mt-0.5 font-medium text-ink-900">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-ink-500">Email status</dt>
              <dd className="mt-1">
                {user?.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-spruce-700">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    Verified
                  </span>
                ) : (
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-medium text-lantern-700">
                      <MailWarning className="h-4 w-4" aria-hidden="true" />
                      Not verified
                    </span>
                    <Button size="sm" variant="secondary" loading={resend.isPending} onClick={() => resend.mutate()}>
                      Send verification email
                    </Button>
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500">Member since</dt>
              <dd className="mt-0.5 font-medium text-ink-900">{formatDate(user?.createdAt)}</dd>
            </div>
          </dl>

          <Button variant="secondary" className="mt-6" loading={logout.isPending} onClick={() => logout.mutate()}>
            Log out
          </Button>
        </section>

        <section className="rounded-xl border border-ink-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Change password</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
            <PasswordInput
              label="Current password"
              autoComplete="current-password"
              error={errors.oldPassword?.message}
              {...register("oldPassword")}
            />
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
            <Button type="submit" loading={changePassword.isPending}>
              Change password
            </Button>
          </form>
        </section>
      </div>
    </>
  );
}
