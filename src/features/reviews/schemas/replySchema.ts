import { z } from "zod";

/** The host's public reply under a review: once, never edited. */
export const replySchema = z.object({
  text: z.string().trim().min(1, "Write your reply first.").max(1000, "Keep your reply under 1,000 characters."),
});

export type ReplyInput = z.infer<typeof replySchema>;
