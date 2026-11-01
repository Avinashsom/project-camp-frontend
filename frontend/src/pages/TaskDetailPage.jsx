import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import AttachmentList from "@/components/tasks/AttachmentList";
import SubtaskList from "@/components/tasks/SubtaskList";
import TaskFormModal from "@/components/tasks/TaskFormModal";
import { useProject } from "@/hooks/useProjects";
import { useDeleteTask, useTask, useUpdateTask } from "@/hooks/useTasks";
import { usePermissions } from "@/hooks/usePermissions";
import { STATUS_OPTIONS } from "@/constants";
import { displayName, formatDate } from "@/utils/format";

function Person({ label, user }) {
  return (
    <div>
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="mt-1.5 flex items-center gap-2 font-medium text-ink-900">
        {user ? (
          <>
            <Avatar user={user} size="sm" />
            {displayName(user)}
          </>
        ) : (
          <span className="font-normal text-ink-400">Unassigned</span>
        )}
      </dd>
    </div>
  );
}

export default function TaskDetailPage() {
  const { projectId, taskId } = useParams();
  const navigate = useNavigate();
  const projectQuery = useProject(projectId);
  const { data: task, isLoading, isError, error, refetch } = useTask(projectId, taskId);
  const perms = usePermissions(projectQuery.data?.role);
  const update = useUpdateTask(projectId);
  const remove = useDeleteTask(projectId);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const backTo = `/projects/${projectId}?tab=tasks`;
  const backLink = (
    <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-spruce-700 hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {projectQuery.data ? projectQuery.data.name : "Back to project"}
    </Link>
  );

  if (isLoading || projectQuery.isLoading) {
    return (
      <>
        {backLink}
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="mt-6 h-40" />
      </>
    );
  }

  if (isError || projectQuery.isError) {
    return (
      <>
        {backLink}
        <ErrorState error={error || projectQuery.error} title="We could not open this task" onRetry={refetch} />
      </>
    );
  }

  const onDelete = () => {
    remove.mutate(task._id, { onSuccess: () => navigate(backTo, { replace: true }) });
  };

  return (
    <>
      {backLink}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-semibold sm:text-3xl">{task.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={task.status} />
            <span className="text-sm text-ink-500">Created {formatDate(task.createdAt)}</span>
          </div>
        </div>
        {perms.canManageTasks && (
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Button variant="dangerOutline" icon={Trash2} onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 text-lg font-semibold">Description</h2>
            {task.description ? (
              <p className="whitespace-pre-wrap break-words text-ink-700">{task.description}</p>
            ) : (
              <p className="text-ink-500">No description.</p>
            )}
          </section>

          <section className="rounded-xl border border-ink-200 bg-white p-5">
            <SubtaskList projectId={projectId} taskId={task._id} subtasks={task.subtasks} canManage={perms.canManageTasks} />
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">Attachments</h2>
            <AttachmentList attachments={task.attachments} />
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-ink-200 bg-white p-5">
          <dl className="space-y-5">
            {perms.canManageTasks && (
              <div>
                <dt className="mb-1.5 text-sm text-ink-500">Status</dt>
                <dd>
                  <Select
                    aria-label="Task status"
                    options={STATUS_OPTIONS}
                    value={task.status}
                    disabled={update.isPending}
                    onChange={(e) => update.mutate({ taskId: task._id, payload: { status: e.target.value } })}
                  />
                </dd>
              </div>
            )}
            <Person label="Assigned to" user={task.assignedTo} />
            <Person label="Created by" user={task.assignedBy} />
          </dl>
          {!perms.canManageTasks && (
            <p className="mt-5 border-t border-ink-100 pt-4 text-sm text-ink-500">
              You can check off subtasks. Project admins manage the rest of the task.
            </p>
          )}
        </aside>
      </div>

      {perms.canManageTasks && <TaskFormModal open={editOpen} onClose={() => setEditOpen(false)} projectId={projectId} task={task} />}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={onDelete}
        loading={remove.isPending}
        title="Delete task"
        description={`"${task.title}" will be deleted with its subtasks and attachments.`}
        confirmLabel="Delete task"
      />
    </>
  );
}
