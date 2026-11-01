import { z } from "zod";
import { ROLE_OPTIONS } from "@/constants";

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(100, "Name must be 100 characters or fewer"),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer").optional(),
});

export const addMemberSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  role: z.enum(ROLE_OPTIONS.map((r) => r.value)),
});
