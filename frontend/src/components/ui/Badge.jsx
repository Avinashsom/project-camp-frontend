import { cn } from "@/utils/cn";
import { ROLE_LABELS, STATUS_LABELS } from "@/constants";

const statusStyles = {
  todo: { chip: "bg-ink-100 text-ink-700", dot: "bg-ink-400" },
  in_progress: { chip: "bg-lantern-100 text-lantern-800", dot: "bg-lantern-500" },
  done: { chip: "bg-spruce-100 text-spruce-800", dot: "bg-spruce-600" },
};

const roleStyles = {
  admin: "bg-spruce-800 text-white",
  project_admin: "bg-spruce-100 text-spruce-800",
  member: "bg-ink-100 text-ink-700",
};

export function StatusBadge({ status, className }) {
  const style = statusStyles[status] || statusStyles.todo;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", style.chip, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} aria-hidden="true" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function RoleBadge({ role, className }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", roleStyles[role] || roleStyles.member, className)}>
      {ROLE_LABELS[role] || role}
    </span>
  );
}

export const statusDotClass = (status) => (statusStyles[status] || statusStyles.todo).dot;
