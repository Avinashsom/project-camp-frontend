import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserMinus, UserPlus, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { RoleBadge } from "@/components/ui/Badge";
import { Button, IconButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import AddMemberModal from "@/components/members/AddMemberModal";
import { useMembers, useRemoveMember, useUpdateMemberRole } from "@/hooks/useProjects";
import { useAuthStore } from "@/store/authStore";
import { ROLE_OPTIONS } from "@/constants";
import { displayName, formatDate } from "@/utils/format";

export default function MembersTab({ project, canManage }) {
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);
  const { data: members, isLoading, isError, error, refetch } = useMembers(project._id);
  const updateRole = useUpdateMemberRole(project._id);
  const removeMember = useRemoveMember(project._id);
  const [addOpen, setAddOpen] = useState(false);
  const [toRemove, setToRemove] = useState(null);

  const onRemove = () => {
    const isSelf = toRemove.user._id === me?._id;
    removeMember.mutate(toRemove.user._id, {
      onSuccess: () => {
        setToRemove(null);
        if (isSelf) navigate("/projects", { replace: true }); // they lost access
      },
      onError: () => setToRemove(null),
    });
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Team members</h2>
        {canManage && (
          <Button icon={UserPlus} onClick={() => setAddOpen(true)}>
            Add member
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      )}
      {isError && <ErrorState error={error} onRetry={refetch} />}
      {members && members.length === 0 && (
        <EmptyState icon={Users} title="No members yet" description="Add teammates by email to start collaborating." />
      )}

      {members && members.length > 0 && (
        <ul className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200 bg-white">
          {members.map((member) => {
            const isSelf = member.user._id === me?._id;
            const rolePending = updateRole.isPending && updateRole.variables?.userId === member.user._id;
            return (
              <li key={member._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar user={member.user} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-900">
                      {displayName(member.user)}
                      {isSelf && <span className="ml-2 text-sm font-normal text-ink-500">(you)</span>}
                    </p>
                    <p className="truncate text-sm text-ink-500">{member.user.email}</p>
                  </div>
                </div>
                <p className="text-sm text-ink-500 sm:w-32">Joined {formatDate(member.joinedAt)}</p>
                <div className="flex items-center gap-2 sm:w-52 sm:justify-end">
                  {canManage ? (
                    <>
                      <Select
                        aria-label={`Role for ${displayName(member.user)}`}
                        options={ROLE_OPTIONS}
                        value={member.role}
                        disabled={rolePending}
                        onChange={(e) => updateRole.mutate({ userId: member.user._id, role: e.target.value })}
                        className="h-9 w-40"
                      />
                      <IconButton
                        icon={UserMinus}
                        variant="danger"
                        label={isSelf ? "Leave project" : `Remove ${displayName(member.user)}`}
                        onClick={() => setToRemove(member)}
                      />
                    </>
                  ) : (
                    <RoleBadge role={member.role} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AddMemberModal open={addOpen} onClose={() => setAddOpen(false)} projectId={project._id} />
      <ConfirmDialog
        open={!!toRemove}
        onClose={() => setToRemove(null)}
        onConfirm={onRemove}
        loading={removeMember.isPending}
        title={toRemove?.user._id === me?._id ? "Leave project" : "Remove member"}
        description={
          toRemove?.user._id === me?._id
            ? "You will lose access to this project."
            : `${displayName(toRemove?.user)} will lose access to this project.`
        }
        confirmLabel={toRemove?.user._id === me?._id ? "Leave project" : "Remove member"}
      />
    </section>
  );
}
