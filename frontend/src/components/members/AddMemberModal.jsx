import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { useAddMember } from "@/hooks/useProjects";
import { addMemberSchema } from "@/validations/project";
import { applyServerErrors } from "@/utils/errors";
import { ROLE_OPTIONS, ROLES } from "@/constants";

export default function AddMemberModal({ open, onClose, projectId }) {
  const add = useAddMember(projectId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(addMemberSchema), defaultValues: { email: "", role: ROLES.MEMBER } });

  useEffect(() => {
    if (open) reset({ email: "", role: ROLES.MEMBER });
  }, [open, reset]);

  const onSubmit = (values) => {
    add.mutate(values, {
      onSuccess: onClose,
      onError: (error) => applyServerErrors(error, setError),
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Add a member" description="The person needs a Project Camp account already.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Email address" type="email" autoFocus error={errors.email?.message} {...register("email")} />
        <Select label="Role" options={ROLE_OPTIONS} error={errors.role?.message} {...register("role")} />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={add.isPending}>
            Add member
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
