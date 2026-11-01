import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/constants";
import * as taskApi from "@/services/endpoints/tasks";

export const useTasks = (projectId, status = "all") =>
  useQuery({
    queryKey: queryKeys.tasks.list(projectId, status),
    queryFn: () => taskApi.getTasks(projectId, status),
    enabled: !!projectId,
  });

export const useTask = (projectId, taskId) =>
  useQuery({
    queryKey: queryKeys.tasks.detail(projectId, taskId),
    queryFn: () => taskApi.getTask(projectId, taskId),
    enabled: !!projectId && !!taskId,
  });

// Any task or subtask change refreshes every task query of that project
const refreshTasks = (projectId) => () =>
  queryClient.invalidateQueries({ queryKey: queryKeys.tasks.byProject(projectId) });

export const useCreateTask = (projectId) =>
  useMutation({
    mutationFn: (payload) => taskApi.createTask(projectId, payload),
    onSuccess: refreshTasks(projectId),
    meta: { successMessage: "Task created" },
  });

export const useUpdateTask = (projectId) =>
  useMutation({
    mutationFn: ({ taskId, payload }) => taskApi.updateTask(projectId, taskId, payload),
    onSuccess: refreshTasks(projectId),
    meta: { successMessage: "Task updated" },
  });

export const useDeleteTask = (projectId) =>
  useMutation({
    mutationFn: (taskId) => taskApi.deleteTask(projectId, taskId),
    onSuccess: (_data, taskId) => {
      queryClient.removeQueries({ queryKey: queryKeys.tasks.detail(projectId, taskId) });
      return refreshTasks(projectId)();
    },
    meta: { successMessage: "Task deleted" },
  });

export const useCreateSubtask = (projectId, taskId) =>
  useMutation({
    mutationFn: (title) => taskApi.createSubtask(projectId, taskId, title),
    onSuccess: refreshTasks(projectId),
    meta: { successMessage: "Subtask added" },
  });

export const useUpdateSubtask = (projectId) =>
  useMutation({
    mutationFn: ({ subTaskId, payload }) => taskApi.updateSubtask(projectId, subTaskId, payload),
    onSuccess: refreshTasks(projectId),
  });

export const useDeleteSubtask = (projectId) =>
  useMutation({
    mutationFn: (subTaskId) => taskApi.deleteSubtask(projectId, subTaskId),
    onSuccess: refreshTasks(projectId),
    meta: { successMessage: "Subtask deleted" },
  });
