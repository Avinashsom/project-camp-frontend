import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { useCreateProject } from "@/hooks/useProjects";
import { projectSchema } from "@/validations/project";
import { applyServerErrors } from "@/utils/errors";

// Used to create a project. Editing lives in ProjectSettings.
export default function ProjectFormModal({ open, onClose, onCreated }) {
  const create = useCreateProject();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(projectSchema), defaultValues: { name: "", description: "" } });

  useEffect(() => {
    if (open) reset({ name: "", description: "" });
  }, [open, reset]);

  const onSubmit = (values) => {
    create.mutate(values, {
      onSuccess: (project) => {
        onClose();
        onCreated?.(project);
      },
      onError: (error) => applyServerErrors(error, setError),
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="New project" description="You will be its admin.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Project name" autoFocus error={errors.name?.message} {...register("name")} />
        <Textarea label="Description (optional)" rows={3} error={errors.description?.message} {...register("description")} />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Create project
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
