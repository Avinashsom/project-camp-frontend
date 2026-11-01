import { api, unwrap } from "@/services/api/client";

export const getProjects = async () => unwrap(await api.get("/projects"));

export const getProject = async (projectId) => unwrap(await api.get(`/projects/${projectId}`));

export const createProject = async (payload) => unwrap(await api.post("/projects", payload));

export const updateProject = async (projectId, payload) =>
  unwrap(await api.put(`/projects/${projectId}`, payload));

export const deleteProject = async (projectId) =>
  unwrap(await api.delete(`/projects/${projectId}`));

export const getMembers = async (projectId) =>
  unwrap(await api.get(`/projects/${projectId}/members`));

export const addMember = async (projectId, payload) =>
  unwrap(await api.post(`/projects/${projectId}/members`, payload));

export const updateMemberRole = async (projectId, userId, role) =>
  unwrap(await api.put(`/projects/${projectId}/members/${userId}`, { role }));

export const removeMember = async (projectId, userId) =>
  unwrap(await api.delete(`/projects/${projectId}/members/${userId}`));
