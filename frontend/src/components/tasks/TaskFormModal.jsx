import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Paperclip, X } from "lucide-react";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { useMembers } from "@/hooks/useProjects";
import { useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import { taskSchema } from "@/validations/task";
import { applyServerErrors } from "@/utils/errors";
import { validateFiles } from "@/utils/files";
import { formatFileSize, displayName } from "@/utils/format";
import { FILE_RULES, STATUS_OPTIONS, TASK_STATUS } from "@/constants";

const emptyValues = { title: "", description: "", status: TASK_STATUS.TODO, assignedTo: "" };

// Creates a task, or edits one when "task" is passed
export default function TaskFormModal({ open, onClose, projectId, task }) {
  const isEdit = !!task;
  const fileInput = useRef(null);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");

  const { data: members = [] } = useMembers(projectId, { enabled: open });
  const create = useCreateTask(projectId);
  const update = useUpdateTask(projectId);
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(taskSchema), defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;
    setFiles([]);
    setFileError("");
    reset(
      task
        ? {
            title: task.title,
            description: task.description || "",
            status: task.status,
            assignedTo: task.assignedTo?._id || "",
          }
        : emptyValues,
    );
  }, [open, task, reset]);

  const onPickFiles = (event) => {
    const combined = [...files, ...Array.from(event.target.files || [])];
    const message = validateFiles(combined);
    setFileError(message);
    if (!message) setFiles(combined);
    event.target.value = ""; // lets the same file be picked again
  };

  const removeFile = (index) => {
    setFiles((current) => current.filter((_, i) => i !== index));
    setFileError("");
  };

  const onSubmit = (values) => {
    // Files need multipart/form-data
    const body = new FormData();
    body.append("title", values.title);
    body.append("description", values.description || "");
    body.append("status", values.status);
    // On edit an empty value tells the backend to remove the assignee
    if (isEdit || values.assignedTo) body.append("assignedTo", values.assignedTo || "");
    files.forEach((file) => body.append("attachments", file));

    const options = { onSuccess: onClose, onError: (error) => applyServerErrors(error, setError) };
    if (isEdit) update.mutate({ taskId: task._id, payload: body }, options);
    else create.mutate(body, options);
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit task" : "New task"} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Title" autoFocus error={errors.title?.message} {...register("title")} />
        <Textarea label="Description (optional)" rows={4} error={errors.description?.message} {...register("description")} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Status" options={STATUS_OPTIONS} error={errors.status?.message} {...register("status")} />
          <Select label="Assign to" error={errors.assignedTo?.message} {...register("assignedTo")}>
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.user._id} value={member.user._id}>
                {displayName(member.user)}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink-800">Attachments</p>
          {isEdit && task.attachments?.length > 0 && (
            <p className="mb-2 text-sm text-ink-500">
              This task already has {task.attachments.length} file{task.attachments.length === 1 ? "" : "s"}. New files are added to them.
            </p>
          )}
          <input
            ref={fileInput}
            type="file"
            multiple
            accept={FILE_RULES.accept}
            onChange={onPickFiles}
            className="sr-only"
            aria-label="Choose attachments"
          />
          <Button variant="secondary" icon={Paperclip} onClick={() => fileInput.current?.click()}>
            Add files
          </Button>
          <p className="mt-1.5 text-sm text-ink-500">PNG, JPG, WEBP or PDF. Up to 5 files, 5 MB each.</p>
          {fileError && (
            <p role="alert" className="mt-1.5 text-sm text-red-600">
              {fileError}
            </p>
          )}
          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex items-center gap-3 rounded-lg border border-ink-200 px-3 py-2 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="text-ink-500">{formatFileSize(file.size)}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                    className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={pending}>
            {isEdit ? "Save changes" : "Create task"}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
