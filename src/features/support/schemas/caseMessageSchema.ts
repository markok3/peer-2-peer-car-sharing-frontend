import { z } from "zod";

/** A message in a case's thread. */
export const caseMessageSchema = z.object({
  text: z.string().trim().min(1, "Write a message first.").max(5000, "Keep your message under 5,000 characters."),
});

export type CaseMessageInput = z.infer<typeof caseMessageSchema>;
