import { useState } from "react";
import { Pencil, Plus, StickyNote, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import NoteFormModal from "@/components/notes/NoteFormModal";
import { useDeleteNote, useNotes } from "@/hooks/useNotes";
import { displayName, formatDate } from "@/utils/format";

export default function NotesTab({ projectId, canManage }) {
  const { data: notes, isLoading, isError, error, refetch } = useNotes(projectId);
  const remove = useDeleteNote(projectId);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (note) => {
    setEditing(note);
    setFormOpen(true);
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Project notes</h2>
        {canManage && (
          <Button icon={Plus} onClick={openCreate}>
            New note
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      )}
      {isError && <ErrorState error={error} onRetry={refetch} />}

      {notes && notes.length === 0 && (
        <EmptyState
          icon={StickyNote}
          title="No notes yet"
          description={canManage ? "Keep decisions, links and meeting notes where the team can find them." : "Project admins can add notes for the team."}
          action={
            canManage && (
              <Button icon={Plus} onClick={openCreate}>
                New note
              </Button>
            )
          }
        />
      )}

      {notes && notes.length > 0 && (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note._id} className="rounded-xl border border-ink-200 bg-white p-4 sm:p-5">
              <p className="whitespace-pre-wrap break-words text-ink-800">{note.content}</p>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
                <span className="flex min-w-0 items-center gap-2 text-sm text-ink-500">
                  <Avatar user={note.createdBy} size="xs" />
                  <span className="truncate">
                    {displayName(note.createdBy)}, {formatDate(note.createdAt)}
                  </span>
                </span>
                {canManage && (
                  <span className="flex shrink-0">
                    <IconButton icon={Pencil} label="Edit note" onClick={() => openEdit(note)} />
                    <IconButton icon={Trash2} variant="danger" label="Delete note" onClick={() => setToDelete(note)} />
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {canManage && <NoteFormModal open={formOpen} onClose={() => setFormOpen(false)} projectId={projectId} note={editing} />}
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => remove.mutate(toDelete._id, { onSettled: () => setToDelete(null) })}
        loading={remove.isPending}
        title="Delete note"
        description="This note will be removed for everyone on the project."
      />
    </section>
  );
}
