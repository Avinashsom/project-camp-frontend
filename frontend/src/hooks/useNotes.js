import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/constants";
import * as noteApi from "@/services/endpoints/notes";

export const useNotes = (projectId) =>
  useQuery({
    queryKey: queryKeys.notes.list(projectId),
    queryFn: () => noteApi.getNotes(projectId),
    enabled: !!projectId,
  });

const refreshNotes = (projectId) => () =>
  queryClient.invalidateQueries({ queryKey: queryKeys.notes.byProject(projectId) });

export const useCreateNote = (projectId) =>
  useMutation({
    mutationFn: (content) => noteApi.createNote(projectId, content),
    onSuccess: refreshNotes(projectId),
    meta: { successMessage: "Note added" },
  });

export const useUpdateNote = (projectId) =>
  useMutation({
    mutationFn: ({ noteId, content }) => noteApi.updateNote(projectId, noteId, content),
    onSuccess: refreshNotes(projectId),
    meta: { successMessage: "Note updated" },
  });

export const useDeleteNote = (projectId) =>
  useMutation({
    mutationFn: (noteId) => noteApi.deleteNote(projectId, noteId),
    onSuccess: refreshNotes(projectId),
    meta: { successMessage: "Note deleted" },
  });
