import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { useCreateNote, useUpdateNote } from "@/hooks/useNotes";
import { noteSchema } from "@/validations/note";
import { applyServerErrors } from "@/utils/errors";

export default function NoteFormModal({ open, onClose, projectId, note }) {
  const isEdit = !!note;
  const create = useCreateNote(projectId);
  const update = useUpdateNote(projectId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(noteSchema), defaultValues: { content: "" } });

  useEffect(() => {
    if (open) reset({ content: note?.content || "" });
  }, [open, note, reset]);

  const onSubmit = ({ content }) => {
    const options = { onSuccess: onClose, onError: (error) => applyServerErrors(error, setError) };
    if (isEdit) update.mutate({ noteId: note._id, content }, options);
    else create.mutate(content, options);
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit note" : "New note"}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Textarea label="Note" rows={7} autoFocus error={errors.content?.message} {...register("content")} />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending || update.isPending}>
            {isEdit ? "Save changes" : "Add note"}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
