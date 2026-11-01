import { z } from "zod";
import { STATUS_OPTIONS } from "@/constants";

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(150, "Title must be 150 characters or fewer"),
  description: z.string().trim().max(1000, "Description must be 1000 characters or fewer").optional(),
  status: z.enum(STATUS_OPTIONS.map((s) => s.value)),
  assignedTo: z.string().optional(),
});

export const subtaskSchema = z.object({
  title: z.string().trim().min(1, "Subtask title is required").max(150, "Title must be 150 characters or fewer"),
});
