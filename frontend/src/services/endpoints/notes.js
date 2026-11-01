import { api, unwrap } from "@/services/api/client";

export const getNotes = async (projectId) => unwrap(await api.get(`/notes/${projectId}`));

export const createNote = async (projectId, content) =>
  unwrap(await api.post(`/notes/${projectId}`, { content }));

export const updateNote = async (projectId, noteId, content) =>
  unwrap(await api.put(`/notes/${projectId}/n/${noteId}`, { content }));

export const deleteNote = async (projectId, noteId) =>
  unwrap(await api.delete(`/notes/${projectId}/n/${noteId}`));
