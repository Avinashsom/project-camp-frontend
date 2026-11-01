import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { getErrorMessage } from "@/utils/errors";

export function Spinner({ className }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-spruce-600", className)} aria-label="Loading" />;
}

export function Skeleton({ className }) {
  return <div className={cn("animate-pulse rounded-lg bg-ink-100", className)} aria-hidden="true" />;
}

export function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50" role="status">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-ink-300 bg-white px-6 py-12 text-center">
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-spruce-50 text-spruce-700">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, title = "We could not load this", onRetry }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-red-100 bg-red-50/60 px-6 py-10 text-center" role="alert">
      <AlertTriangle className="mb-3 h-8 w-8 text-red-500" aria-hidden="true" />
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-600">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}
