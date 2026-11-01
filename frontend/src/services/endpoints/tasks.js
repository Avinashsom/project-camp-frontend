import { api, unwrap } from "@/services/api/client";

export const getTasks = async (projectId, status) =>
  unwrap(
    await api.get(`/tasks/${projectId}`, {
      params: status && status !== "all" ? { status } : undefined,
    }),
  );

export const getTask = async (projectId, taskId) =>
  unwrap(await api.get(`/tasks/${projectId}/t/${taskId}`));

// payload can be a FormData object (with files) or a plain object (JSON)
export const createTask = async (projectId, payload) =>
  unwrap(await api.post(`/tasks/${projectId}`, payload));

export const updateTask = async (projectId, taskId, payload) =>
  unwrap(await api.put(`/tasks/${projectId}/t/${taskId}`, payload));

export const deleteTask = async (projectId, taskId) =>
  unwrap(await api.delete(`/tasks/${projectId}/t/${taskId}`));

export const createSubtask = async (projectId, taskId, title) =>
  unwrap(await api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, { title }));

export const updateSubtask = async (projectId, subTaskId, payload) =>
  unwrap(await api.put(`/tasks/${projectId}/st/${subTaskId}`, payload));

export const deleteSubtask = async (projectId, subTaskId) =>
  unwrap(await api.delete(`/tasks/${projectId}/st/${subTaskId}`));
