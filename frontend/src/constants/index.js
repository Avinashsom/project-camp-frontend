export const ROLES = Object.freeze({
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin",
  MEMBER: "member",
});

export const ROLE_LABELS = {
  admin: "Admin",
  project_admin: "Project admin",
  member: "Member",
};

export const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const TASK_STATUS = Object.freeze({
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
});

export const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

// Must match the backend multer rules
export const FILE_RULES = Object.freeze({
  maxFiles: 5,
  maxSizeBytes: 5 * 1024 * 1024,
  allowedTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
  accept: ".png,.jpg,.jpeg,.webp,.pdf",
});

export const queryKeys = {
  currentUser: ["currentUser"],
  health: ["health"],
  projects: {
    all: ["projects"],
    detail: (projectId) => ["projects", projectId],
    members: (projectId) => ["projects", projectId, "members"],
  },
  tasks: {
    byProject: (projectId) => ["tasks", projectId],
    list: (projectId, status) => ["tasks", projectId, "list", status || "all"],
    detail: (projectId, taskId) => ["tasks", projectId, "detail", taskId],
  },
  notes: {
    byProject: (projectId) => ["notes", projectId],
    list: (projectId) => ["notes", projectId, "list"],
  },
};
