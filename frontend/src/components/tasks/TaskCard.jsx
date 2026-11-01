import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { AttachmentCount } from "@/components/tasks/AttachmentList";
import { STATUS_OPTIONS } from "@/constants";
import { displayName } from "@/utils/format";

export default function TaskCard({ task, projectId, canManage, onStatusChange, statusPending }) {
  return (
    <article className="rounded-lg border border-ink-200 bg-white p-3 transition-colors hover:border-spruce-400">
      <Link
        to={`/projects/${projectId}/tasks/${task._id}`}
        className="line-clamp-2 font-semibold text-ink-900 hover:text-spruce-700"
      >
        {task.title}
      </Link>
      {task.description && <p className="mt-1 line-clamp-2 text-sm text-ink-500">{task.description}</p>}

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-sm text-ink-600">
          {task.assignedTo ? (
            <>
              <Avatar user={task.assignedTo} size="xs" />
              <span className="truncate">{displayName(task.assignedTo)}</span>
            </>
          ) : (
            <span className="text-ink-400">Unassigned</span>
          )}
        </span>
        <AttachmentCount count={task.attachments?.length} />
      </div>

      {canManage && (
        <select
          aria-label={`Status of ${task.title}`}
          value={task.status}
          disabled={statusPending}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className="mt-3 h-8 w-full rounded-md border border-ink-200 bg-ink-50 px-2 text-sm text-ink-700 hover:border-ink-300 disabled:opacity-60"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </article>
  );
}
