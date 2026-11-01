import { z } from "zod";

export const noteSchema = z.object({
  content: z.string().trim().min(1, "Write something first").max(2000, "A note can be up to 2000 characters"),
});
