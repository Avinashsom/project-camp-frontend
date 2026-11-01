import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ListChecks, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Field";
import { useCreateSubtask, useDeleteSubtask, useUpdateSubtask } from "@/hooks/useTasks";
import { subtaskSchema } from "@/validations/task";
import { cn } from "@/utils/cn";
import { applyServerErrors } from "@/utils/errors";

function AddSubtaskForm({ projectId, taskId }) {
  const create = useCreateSubtask(projectId, taskId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(subtaskSchema), defaultValues: { title: "" } });

  const onSubmit = ({ title }) => {
    create.mutate(title, {
      onSuccess: () => reset({ title: "" }),
      onError: (error) => applyServerErrors(error, setError),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex items-start gap-2" noValidate>
      <div className="flex-1">
        <Input aria-label="New subtask title" placeholder="Add a subtask" error={errors.title?.message} {...register("title")} />
      </div>
      <Button type="submit" icon={Plus} loading={create.isPending}>
        Add
      </Button>
    </form>
  );
}

function SubtaskRow({ subtask, projectId, canManage, onDelete }) {
  const update = useUpdateSubtask(projectId);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(subtask.title);

  const toggle = () =>
    update.mutate({ subTaskId: subtask._id, payload: { isCompleted: !subtask.isCompleted } });

  const saveTitle = () => {
    const next = title.trim();
    if (!next || next === subtask.title) {
      setTitle(subtask.title);
      setEditing(false);
      return;
    }
    update.mutate(
      { subTaskId: subtask._id, payload: { title: next } },
      { onSuccess: () => setEditing(false) },
    );
  };

  return (
    <li className="flex items-center gap-3 py-2.5">
      <input
        type="checkbox"
        checked={subtask.isCompleted}
        onChange={toggle}
        disabled={update.isPending}
        aria-label={`Mark "${subtask.title}" as ${subtask.isCompleted ? "not done" : "done"}`}
        className="h-4 w-4 shrink-0 cursor-pointer rounded border-ink-300 text-spruce-700 focus:ring-spruce-500"
      />
      {editing ? (
        <>
          <input
            autoFocus
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveTitle();
              if (e.key === "Escape") {
                setTitle(subtask.title);
                setEditing(false);
              }
            }}
            aria-label="Subtask title"
            className="h-9 min-w-0 flex-1 rounded-lg border border-ink-300 px-2.5 text-sm focus:border-spruce-600 focus:outline-none focus:ring-2 focus:ring-spruce-500/30"
          />
          <IconButton icon={Check} label="Save title" onClick={saveTitle} disabled={update.isPending} />
          <IconButton
            icon={X}
            label="Cancel editing"
            onClick={() => {
              setTitle(subtask.title);
              setEditing(false);
            }}
          />
        </>
      ) : (
        <>
          <span className={cn("min-w-0 flex-1 break-words text-sm", subtask.isCompleted && "text-ink-400 line-through")}>
            {subtask.title}
          </span>
          {canManage && (
            <>
              <IconButton icon={Pencil} label="Edit subtask" onClick={() => setEditing(true)} />
              <IconButton icon={Trash2} variant="danger" label="Delete subtask" onClick={() => onDelete(subtask)} />
            </>
          )}
        </>
      )}
    </li>
  );
}

export default function SubtaskList({ projectId, taskId, subtasks = [], canManage }) {
  const remove = useDeleteSubtask(projectId);
  const [toDelete, setToDelete] = useState(null);

  const done = subtasks.filter((s) => s.isCompleted).length;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Subtasks</h2>
        {subtasks.length > 0 && (
          <span className="text-sm text-ink-500">
            {done} of {subtasks.length} done
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div
          className="mb-2 h-1.5 overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={subtasks.length}
          aria-valuenow={done}
          aria-label="Subtasks completed"
        >
          <div className="h-full bg-spruce-600 transition-all" style={{ width: `${(done / subtasks.length) * 100}%` }} />
        </div>
      )}

      {subtasks.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-ink-500">
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          {canManage ? "Break this task into smaller steps." : "No subtasks on this task."}
        </p>
      ) : (
        <ul className="divide-y divide-ink-100">
          {subtasks.map((subtask) => (
            <SubtaskRow key={subtask._id} subtask={subtask} projectId={projectId} canManage={canManage} onDelete={setToDelete} />
          ))}
        </ul>
      )}

      {canManage && <AddSubtaskForm projectId={projectId} taskId={taskId} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => remove.mutate(toDelete._id, { onSettled: () => setToDelete(null) })}
        loading={remove.isPending}
        title="Delete subtask"
        description={`"${toDelete?.title}" will be removed from this task.`}
      />
    </section>
  );
}
