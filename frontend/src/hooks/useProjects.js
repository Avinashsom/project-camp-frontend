import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/constants";
import * as projectApi from "@/services/endpoints/projects";

export const useProjects = () =>
  useQuery({ queryKey: queryKeys.projects.all, queryFn: projectApi.getProjects });

export const useProject = (projectId) =>
  useQuery({
    queryKey: queryKeys.projects.detail(projectId),
    queryFn: () => projectApi.getProject(projectId),
    enabled: !!projectId,
  });

export const useCreateProject = () =>
  useMutation({
    mutationFn: projectApi.createProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
    meta: { successMessage: "Project created" },
  });

export const useUpdateProject = (projectId) =>
  useMutation({
    mutationFn: (payload) => projectApi.updateProject(projectId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
    meta: { successMessage: "Project updated" },
  });

export const useDeleteProject = () =>
  useMutation({
    mutationFn: projectApi.deleteProject,
    onSuccess: (_data, projectId) => {
      queryClient.removeQueries({ queryKey: queryKeys.projects.detail(projectId) });
      queryClient.removeQueries({ queryKey: queryKeys.tasks.byProject(projectId) });
      queryClient.removeQueries({ queryKey: queryKeys.notes.byProject(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
    meta: { successMessage: "Project deleted" },
  });

export const useMembers = (projectId, { enabled = true } = {}) =>
  useQuery({
    queryKey: queryKeys.projects.members(projectId),
    queryFn: () => projectApi.getMembers(projectId),
    enabled: !!projectId && enabled,
  });

const refreshProject = () => queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });

export const useAddMember = (projectId) =>
  useMutation({
    mutationFn: (payload) => projectApi.addMember(projectId, payload),
    onSuccess: refreshProject,
    meta: { successMessage: "Member added" },
  });

export const useUpdateMemberRole = (projectId) =>
  useMutation({
    mutationFn: ({ userId, role }) => projectApi.updateMemberRole(projectId, userId, role),
    onSuccess: refreshProject,
    meta: { successMessage: "Role updated" },
  });

export const useRemoveMember = (projectId) =>
  useMutation({
    mutationFn: (userId) => projectApi.removeMember(projectId, userId),
    onSuccess: refreshProject,
    meta: { successMessage: "Member removed" },
  });
