import { ROLES } from "@/constants";

// Mirrors the backend permission matrix. The server still enforces it;
// this only decides which controls are shown.
export function usePermissions(role) {
  const isAdmin = role === ROLES.ADMIN;
  const isProjectAdmin = role === ROLES.PROJECT_ADMIN;
  return {
    role,
    isAdmin,
    canManageTasks: isAdmin || isProjectAdmin, // tasks and subtasks: create, edit, delete
    canManageNotes: isAdmin,
    canManageMembers: isAdmin,
    canEditProject: isAdmin,
  };
}
