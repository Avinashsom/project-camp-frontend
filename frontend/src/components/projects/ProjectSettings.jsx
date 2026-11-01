import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDeleteProject, useUpdateProject } from "@/hooks/useProjects";
import { projectSchema } from "@/validations/project";
import { applyServerErrors } from "@/utils/errors";

export default function ProjectSettings({ project }) {
  const navigate = useNavigate();
  const update = useUpdateProject(project._id);
  const remove = useDeleteProject();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: project.name, description: project.description || "" },
  });

  useEffect(() => {
    reset({ name: project.name, description: project.description || "" });
  }, [project.name, project.description, reset]);

  const onSubmit = (values) => {
    update.mutate(values, { onError: (error) => applyServerErrors(error, setError) });
  };

  const onDelete = () => {
    remove.mutate(project._id, { onSuccess: () => navigate("/projects", { replace: true }) });
  };

  return (
    <div className="max-w-2xl space-y-8">
      <section className="rounded-xl border border-ink-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Project details</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
          <Input label="Project name" error={errors.name?.message} {...register("name")} />
          <Textarea label="Description" rows={4} error={errors.description?.message} {...register("description")} />
          <Button type="submit" loading={update.isPending} disabled={!isDirty}>
            Save changes
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-red-700">Delete this project</h2>
        <p className="mt-1 text-sm text-ink-600">
          This permanently removes the project together with its members, tasks, subtasks, attachments and notes. It cannot be undone.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setConfirmOpen(true)}>
          Delete project
        </Button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={onDelete}
        loading={remove.isPending}
        title="Delete project"
        description={`This will permanently delete "${project.name}" and everything in it.`}
        confirmLabel="Delete project"
        requireText={project.name}
      />
    </div>
  );
}
