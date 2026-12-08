import { z } from "zod";

/** A message in a case's thread: text, photos (uploaded to Media) or both. */
export const caseMessageSchema = z
  .object({
    text: z.string().trim().max(5000, "Keep your message under 5,000 characters."),
    photoIds: z.array(z.string()).max(10, "Send up to 10 photos at a time."),
  })
  .refine((value) => value.text.length > 0 || value.photoIds.length > 0, {
    message: "Write a message or add a photo first.",
    path: ["text"],
  });

export type CaseMessageInput = z.infer<typeof caseMessageSchema>;
